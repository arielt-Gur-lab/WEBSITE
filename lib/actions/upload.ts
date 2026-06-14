"use server"

import { randomUUID } from "crypto"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { UPLOAD_BUCKET } from "@/lib/storage/uploads"

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

export async function uploadImage(formData: FormData): Promise<{
  url: string | null
  error: string | null
}> {
  const auth = await getAdminAuth()
  if (!auth) return { url: null, error: "Not authorized" }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { url: null, error: "Not authenticated" }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return { url: null, error: "No file provided" }
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return {
      url: null,
      error: "Invalid file type. Allowed: JPEG, PNG, WebP, GIF",
    }
  }

  if (file.size > MAX_FILE_SIZE) {
    return { url: null, error: "File too large. Maximum size is 5 MB" }
  }

  const ext = EXT_BY_TYPE[file.type] ?? "bin"
  const now = new Date()
  const path = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const { error: uploadError } = await supabase.storage
    .from(UPLOAD_BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    return { url: null, error: uploadError.message }
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(UPLOAD_BUCKET).getPublicUrl(path)

  try {
    const fileName = path.split("/").pop() ?? file.name
    const { error: indexError } = await supabase.from("uploaded_images").insert({
      path,
      url: publicUrl,
      file_name: fileName,
      content_type: file.type,
      size_bytes: file.size,
      uploaded_by: user.id,
    } as never)
    if (indexError) {
      console.error("[upload] Failed to index uploaded image:", indexError.message)
    }
  } catch (err) {
    console.error("[upload] Failed to index uploaded image:", err)
  }

  return { url: publicUrl, error: null }
}
