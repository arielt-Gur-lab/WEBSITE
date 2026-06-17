"use server"

import { randomUUID } from "crypto"
import { revalidatePath } from "next/cache"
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

export type UploadImageResult = {
  id: string | null
  url: string | null
  displayName: string | null
  error: string | null
}

function defaultDisplayName(file: File): string {
  const base = file.name.replace(/\.[^.]+$/, "")
  return base.trim() || file.name
}

function parseOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export async function uploadImageFile(
  file: File,
  options?: { displayName?: string | null; category?: string | null }
): Promise<UploadImageResult> {
  const auth = await getAdminAuth()
  if (!auth) return { id: null, url: null, displayName: null, error: "Not authorized" }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { id: null, url: null, displayName: null, error: "Not authenticated" }
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return {
      id: null,
      url: null,
      displayName: null,
      error: "Invalid file type. Allowed: JPEG, PNG, WebP, GIF",
    }
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      id: null,
      url: null,
      displayName: null,
      error: "File too large. Maximum size is 5 MB",
    }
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
    return { id: null, url: null, displayName: null, error: uploadError.message }
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(UPLOAD_BUCKET).getPublicUrl(path)

  const displayName =
    options?.displayName?.trim() || defaultDisplayName(file)
  const category = options?.category?.trim() || null
  const fileName = path.split("/").pop() ?? file.name

  try {
    const { data: inserted, error: indexError } = await supabase
      .from("uploaded_images")
      .insert({
        path,
        url: publicUrl,
        file_name: fileName,
        display_name: displayName,
        category,
        content_type: file.type,
        size_bytes: file.size,
        uploaded_by: user.id,
      } as never)
      .select("id")
      .single()

    if (indexError) {
      console.error("[upload] Failed to index uploaded image:", indexError.message)
      return {
        id: null,
        url: publicUrl,
        displayName,
        error: null,
      }
    }

    return {
      id: (inserted as { id: string } | null)?.id ?? null,
      url: publicUrl,
      displayName,
      error: null,
    }
  } catch (err) {
    console.error("[upload] Failed to index uploaded image:", err)
    return {
      id: null,
      url: publicUrl,
      displayName,
      error: null,
    }
  }
}

export async function uploadImage(formData: FormData): Promise<UploadImageResult> {
  const file = formData.get("file")
  if (!(file instanceof File)) {
    return { id: null, url: null, displayName: null, error: "No file provided" }
  }

  const displayName = parseOptionalString(formData.get("displayName"))
  const category = parseOptionalString(formData.get("category"))

  const result = await uploadImageFile(file, { displayName, category })
  if (!result.error) {
    revalidatePath("/admin/images")
  }
  return result
}
