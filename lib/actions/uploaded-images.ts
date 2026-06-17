"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"

export type UploadedImageRecord = {
  id: string
  path: string
  url: string
  file_name: string | null
  display_name: string | null
  category: string | null
  content_type: string | null
  size_bytes: number | null
  created_at: string
}

const FULL_SELECT =
  "id, path, url, file_name, display_name, category, content_type, size_bytes, created_at"

const LEGACY_SELECT =
  "id, path, url, file_name, content_type, size_bytes, created_at"

function mapLegacyRow(
  row: Record<string, unknown>
): UploadedImageRecord {
  return {
    id: String(row.id),
    path: String(row.path),
    url: String(row.url),
    file_name: (row.file_name as string | null) ?? null,
    display_name: (row.display_name as string | null) ?? null,
    category: (row.category as string | null) ?? null,
    content_type: (row.content_type as string | null) ?? null,
    size_bytes: (row.size_bytes as number | null) ?? null,
    created_at: String(row.created_at),
  }
}

export async function listUploadedImagesAdmin(): Promise<{
  images: UploadedImageRecord[]
  error: string | null
}> {
  const auth = await getAdminAuth()
  if (!auth) return { images: [], error: "Not authorized" }

  const supabase = await createClient()

  let { data, error } = await supabase
    .from("uploaded_images")
    .select(FULL_SELECT)
    .order("created_at", { ascending: false })

  if (error) {
    const missingColumn =
      error.message.includes("display_name") ||
      error.message.includes("category")

    if (!missingColumn) {
      return { images: [], error: error.message }
    }

    const fallback = await supabase
      .from("uploaded_images")
      .select(LEGACY_SELECT)
      .order("created_at", { ascending: false })

    if (fallback.error) {
      return { images: [], error: fallback.error.message }
    }

    data = (fallback.data ?? []).map((row) => ({
      ...(row as Record<string, unknown>),
      display_name: null,
      category: null,
    })) as never
    error = null
  }

  return {
    images: (data ?? []).map((row) =>
      mapLegacyRow(row as Record<string, unknown>)
    ),
    error: null,
  }
}

export async function updateUploadedImage(
  id: string,
  data: { display_name?: string | null; category?: string | null }
): Promise<{ error: string | null }> {
  const auth = await getAdminAuth()
  if (!auth) return { error: "Not authorized" }

  const supabase = await createClient()
  const payload: Record<string, string | null> = {}
  if ("display_name" in data) {
    payload.display_name =
      typeof data.display_name === "string" && data.display_name.trim()
        ? data.display_name.trim()
        : null
  }
  if ("category" in data) {
    payload.category =
      typeof data.category === "string" && data.category.trim()
        ? data.category.trim()
        : null
  }

  const { error } = await supabase
    .from("uploaded_images")
    .update(payload as never)
    .eq("id", id)

  if (error) {
    const missingColumn =
      error.message.includes("display_name") ||
      error.message.includes("category")
    if (missingColumn) {
      return {
        error:
          "Image naming is not available yet. Run migration 042_uploaded_images_naming.sql on Supabase.",
      }
    }
    return { error: error.message }
  }

  revalidatePath("/admin/images")
  return { error: null }
}

export async function deleteUploadedImage(
  id: string
): Promise<{ error: string | null }> {
  const auth = await getAdminAuth()
  if (!auth) return { error: "Not authorized" }

  const supabase = await createClient()
  const { data: row, error: fetchError } = await supabase
    .from("uploaded_images")
    .select("path")
    .eq("id", id)
    .single()

  if (fetchError || !row) {
    return { error: fetchError?.message ?? "Image not found" }
  }

  const path = (row as { path: string }).path
  const { error: storageError } = await supabase.storage
    .from("uploads")
    .remove([path])

  if (storageError) {
    return { error: storageError.message }
  }

  const { error: deleteError } = await supabase
    .from("uploaded_images")
    .delete()
    .eq("id", id)

  if (deleteError) return { error: deleteError.message }

  revalidatePath("/admin/images")
  return { error: null }
}
