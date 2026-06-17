import { createClient } from "@/lib/supabase/server"

export const UPLOAD_BUCKET = "uploads"

export const UPLOAD_PUBLIC_PATH = "/storage/v1/object/public/uploads/"

type StorageListClient = {
  storage: {
    from: (bucket: string) => {
      list: (
        path: string,
        options?: {
          limit?: number
          sortBy?: { column: string; order: string }
        }
      ) => Promise<{
        data: Array<{
          name: string
          id: string | null
          metadata: Record<string, unknown> | null
        }> | null
        error: { message: string } | null
      }>
      getPublicUrl: (path: string) => { data: { publicUrl: string } }
    }
  }
}

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>

const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".gif"]

function isImageFile(name: string): boolean {
  const lower = name.toLowerCase()
  return IMAGE_EXT.some((ext) => lower.endsWith(ext))
}

function isStorageFolder(item: {
  name: string
  id: string | null
  metadata: Record<string, unknown> | null
}): boolean {
  if (item.id) return false
  if (item.metadata && Object.keys(item.metadata).length > 0) return false
  return !isImageFile(item.name)
}

/** Recursively list image paths in the uploads bucket. */
async function listUploadPaths(
  supabase: StorageListClient,
  folder: string,
  acc: string[]
): Promise<void> {
  const { data, error } = await supabase.storage
    .from(UPLOAD_BUCKET)
    .list(folder, {
      limit: 200,
      sortBy: { column: "name", order: "asc" },
    })

  if (error) {
    console.error("uploads list error:", folder || "(root)", error.message)
    return
  }
  if (!data) return

  for (const item of data) {
    const path = folder ? `${folder}/${item.name}` : item.name
    if (isStorageFolder(item)) {
      await listUploadPaths(supabase, path, acc)
    } else if (isImageFile(item.name)) {
      acc.push(path)
    }
  }
}

export type UploadImageItem = { url: string; label: string; path: string }

export function uploadPathToPublicUrl(
  supabase: StorageListClient,
  path: string
): string {
  const {
    data: { publicUrl },
  } = supabase.storage.from(UPLOAD_BUCKET).getPublicUrl(path)
  return publicUrl
}

export function uploadItemFromPath(
  supabase: StorageListClient,
  path: string
): UploadImageItem {
  const parts = path.split("/")
  const fileName = parts[parts.length - 1] ?? path
  const folderHint = parts.length >= 2 ? `${parts[parts.length - 2]}/` : ""
  return {
    url: uploadPathToPublicUrl(supabase, path),
    label: `${folderHint}${fileName}`,
    path,
  }
}

export async function listUploadedImageItems(
  supabase: StorageListClient
): Promise<UploadImageItem[]> {
  const paths: string[] = []
  await listUploadPaths(supabase, "", paths)

  return paths
    .map((path) => uploadItemFromPath(supabase, path))
    .sort((a, b) => b.path.localeCompare(a.path))
}

/** URLs indexed in uploaded_images table (primary source for Choose Image picker). */
export async function listUploadedImagesFromTable(
  supabase: ServerSupabaseClient
): Promise<UploadImageItem[]> {
  const { data, error } = await supabase
    .from("uploaded_images")
    .select("path, url, file_name, display_name, category, created_at")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("uploaded_images select error:", error.message)
    return []
  }

  return (data ?? []).map((row) => {
    const r = row as {
      path: string
      url: string
      file_name: string | null
      display_name: string | null
      category: string | null
    }
    const parts = r.path.split("/")
    const folderHint = parts.length >= 2 ? `${parts[parts.length - 2]}/` : ""
    const fallback = r.file_name ?? `${folderHint}${parts[parts.length - 1] ?? r.path}`
    const label = r.display_name ?? fallback
    return { url: r.url, label, path: r.path }
  })
}

/** URLs from DB tables that point at the uploads bucket (fallback for legacy uploads). */
export async function listUploadedImageUrlsFromDb(
  supabase: ServerSupabaseClient
): Promise<UploadImageItem[]> {
  const urls = new Set<string>()

  const tables = [
    { table: "gallery_images" as const, column: "image_url" },
    { table: "gallery_images" as const, column: "thumbnail_url" },
    { table: "news_items" as const, column: "image_url" },
    { table: "capabilities" as const, column: "image_url" },
    { table: "people" as const, column: "image_url" },
    { table: "projects" as const, column: "image_url" },
  ]

  for (const { table, column } of tables) {
    const { data } = await supabase.from(table).select(column)
    for (const row of data ?? []) {
      const url = (row as Record<string, string | null>)[column]
      if (url && url.includes(UPLOAD_PUBLIC_PATH)) urls.add(url)
    }
  }

  return Array.from(urls)
    .map((url) => {
      const idx = url.indexOf(UPLOAD_PUBLIC_PATH)
      const path = idx >= 0 ? decodeURIComponent(url.slice(idx + UPLOAD_PUBLIC_PATH.length)) : url
      const fileName = path.split("/").pop() ?? path
      return { url, label: fileName, path }
    })
    .sort((a, b) => b.path.localeCompare(a.path))
}

export async function listAllUploadedImageItems(
  supabase: ServerSupabaseClient,
  storageClient?: StorageListClient
): Promise<UploadImageItem[]> {
  const [fromTable, fromDb, fromStorage] = await Promise.all([
    listUploadedImagesFromTable(supabase),
    listUploadedImageUrlsFromDb(supabase),
    storageClient ? listUploadedImageItems(storageClient) : Promise.resolve([]),
  ])
  const byUrl = new Map<string, UploadImageItem>()
  for (const item of [...fromTable, ...fromDb, ...fromStorage]) {
    byUrl.set(item.url, item)
  }
  return Array.from(byUrl.values()).sort((a, b) => b.path.localeCompare(a.path))
}
