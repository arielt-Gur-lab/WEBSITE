"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { uploadImageFile, type UploadImageResult } from "@/lib/actions/upload"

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

function parseOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export async function listUploadedImagesAdmin(): Promise<{
  images: UploadedImageRecord[]
  error: string | null
}> {
  const auth = await getAdminAuth()
  if (!auth) return { images: [], error: "Not authorized" }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("uploaded_images")
    .select(
      "id, path, url, file_name, display_name, category, content_type, size_bytes, created_at"
    )
    .order("created_at", { ascending: false })

  if (error) return { images: [], error: error.message }
  return { images: (data ?? []) as UploadedImageRecord[], error: null }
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

  if (error) return { error: error.message }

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

export async function uploadMultipleImages(formData: FormData): Promise<{
  results: UploadImageResult[]
  error: string | null
}> {
  const auth = await getAdminAuth()
  if (!auth) return { results: [], error: "Not authorized" }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File)
  if (files.length === 0) {
    return { results: [], error: "No files provided" }
  }

  const category = parseOptionalString(formData.get("category"))
  if (files.length > 1 && !category) {
    return { results: [], error: "Category is required when uploading multiple images" }
  }

  const namesRaw = formData.get("displayNames")
  let displayNames: string[] = []
  if (typeof namesRaw === "string" && namesRaw.trim()) {
    try {
      const parsed = JSON.parse(namesRaw)
      if (Array.isArray(parsed)) {
        displayNames = parsed.map((n) => (typeof n === "string" ? n.trim() : ""))
      }
    } catch {
      return { results: [], error: "Invalid display names payload" }
    }
  }

  const results: UploadImageResult[] = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const displayName = displayNames[i] || null
    const result = await uploadImageFile(file, {
      displayName,
      category,
    })
    results.push(result)
    if (result.error) {
      return { results, error: result.error }
    }
  }

  revalidatePath("/admin/images")
  return { results, error: null }
}
