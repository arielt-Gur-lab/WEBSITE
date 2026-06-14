import { createClient } from "@/lib/supabase/server"

export const UPLOAD_BUCKET = "uploads"

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>

const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".gif"]

function isImageFile(name: string): boolean {
  const lower = name.toLowerCase()
  return IMAGE_EXT.some((ext) => lower.endsWith(ext))
}

/** Recursively list image paths in the uploads bucket. */
async function listUploadPaths(
  supabase: ServerSupabaseClient,
  folder: string,
  acc: string[]
): Promise<void> {
  const { data, error } = await supabase.storage
    .from(UPLOAD_BUCKET)
    .list(folder, {
      limit: 200,
      sortBy: { column: "created_at", order: "desc" },
    })

  if (error || !data) return

  for (const item of data) {
    const path = folder ? `${folder}/${item.name}` : item.name
    if (item.id === null) {
      await listUploadPaths(supabase, path, acc)
    } else if (isImageFile(item.name)) {
      acc.push(path)
    }
  }
}

export type UploadImageItem = { url: string; label: string; path: string }

export async function listUploadedImageItems(
  supabase: ServerSupabaseClient
): Promise<UploadImageItem[]> {
  const paths: string[] = []
  await listUploadPaths(supabase, "", paths)

  return paths
    .map((path) => {
      const {
        data: { publicUrl },
      } = supabase.storage.from(UPLOAD_BUCKET).getPublicUrl(path)
      const parts = path.split("/")
      const fileName = parts[parts.length - 1] ?? path
      const folderHint =
        parts.length >= 2 ? `${parts[parts.length - 2]}/` : ""
      return {
        url: publicUrl,
        label: `${folderHint}${fileName}`,
        path,
      }
    })
    .sort((a, b) => b.path.localeCompare(a.path))
}
