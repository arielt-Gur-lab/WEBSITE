import "server-only"

import { randomUUID } from "crypto"
import type { createClient } from "@/lib/supabase/server"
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

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>

type UploadableFile = {
  name: string
  type: string
  size: number
  arrayBuffer: () => Promise<ArrayBuffer>
}

export function isUploadableFile(value: unknown): value is UploadableFile {
  return (
    value != null &&
    typeof value === "object" &&
    "arrayBuffer" in value &&
    typeof (value as UploadableFile).arrayBuffer === "function" &&
    "name" in value &&
    typeof (value as UploadableFile).name === "string" &&
    "size" in value &&
    typeof (value as UploadableFile).size === "number"
  )
}

export function getUploadFileFromFormData(
  formData: FormData,
  key: string
): UploadableFile | null {
  const entry = formData.get(key)
  return isUploadableFile(entry) ? entry : null
}

export function getUploadFilesFromFormData(
  formData: FormData,
  key: string
): UploadableFile[] {
  const files: UploadableFile[] = []
  for (const entry of formData.getAll(key)) {
    if (isUploadableFile(entry)) files.push(entry)
  }
  return files
}

function defaultDisplayName(file: UploadableFile): string {
  const base = file.name.replace(/\.[^.]+$/, "")
  return base.trim() || file.name
}

function parseOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function parseDisplayNamesFromFormData(
  formData: FormData
): string[] | { error: string } {
  const namesRaw = formData.get("displayNames")
  if (typeof namesRaw !== "string" || !namesRaw.trim()) return []

  try {
    const parsed = JSON.parse(namesRaw)
    if (!Array.isArray(parsed)) {
      return { error: "Invalid display names payload" }
    }
    return parsed.map((n) => (typeof n === "string" ? n.trim() : ""))
  } catch {
    return { error: "Invalid display names payload" }
  }
}

async function indexUploadedImage(
  supabase: ServerSupabaseClient,
  userId: string,
  payload: {
    path: string
    url: string
    fileName: string
    displayName: string
    category: string | null
    contentType: string
    sizeBytes: number
  }
): Promise<string | null> {
  const baseRow = {
    path: payload.path,
    url: payload.url,
    file_name: payload.fileName,
    content_type: payload.contentType,
    size_bytes: payload.sizeBytes,
    uploaded_by: userId,
  }

  const fullRow = {
    ...baseRow,
    display_name: payload.displayName,
    category: payload.category,
  }

  const { data, error } = await supabase
    .from("uploaded_images")
    .insert(fullRow as never)
    .select("id")
    .single()

  if (!error) {
    return (data as { id: string } | null)?.id ?? null
  }

  const missingColumn =
    error.message.includes("display_name") ||
    error.message.includes("category")

  if (!missingColumn) {
    console.error("[upload] Failed to index uploaded image:", error.message)
    return null
  }

  const { data: fallbackData, error: fallbackError } = await supabase
    .from("uploaded_images")
    .insert(baseRow as never)
    .select("id")
    .single()

  if (fallbackError) {
    console.error("[upload] Failed to index uploaded image:", fallbackError.message)
    return null
  }

  return (fallbackData as { id: string } | null)?.id ?? null
}

export async function uploadImageFileCore(
  supabase: ServerSupabaseClient,
  userId: string,
  file: UploadableFile,
  options?: { displayName?: string | null; category?: string | null }
): Promise<UploadImageResult> {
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

  if (file.size === 0) {
    return {
      id: null,
      url: null,
      displayName: null,
      error: "File is empty",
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

  const id = await indexUploadedImage(supabase, userId, {
    path,
    url: publicUrl,
    fileName,
    displayName,
    category,
    contentType: file.type,
    sizeBytes: file.size,
  })

  return {
    id,
    url: publicUrl,
    displayName,
    error: null,
  }
}

export async function processUploadFormData(
  supabase: ServerSupabaseClient,
  userId: string,
  formData: FormData
): Promise<{ results: UploadImageResult[]; error: string | null }> {
  const singleFile = getUploadFileFromFormData(formData, "file")
  const multipleFiles = getUploadFilesFromFormData(formData, "files")
  const files = singleFile ? [singleFile] : multipleFiles

  if (files.length === 0) {
    return { results: [], error: "No file provided" }
  }

  const category = parseOptionalString(formData.get("category"))
  if (files.length > 1 && !category) {
    return {
      results: [],
      error: "Category is required when uploading multiple images",
    }
  }

  const displayNamesParsed = parseDisplayNamesFromFormData(formData)
  if ("error" in displayNamesParsed) {
    return { results: [], error: displayNamesParsed.error }
  }

  const displayNameSingle = parseOptionalString(formData.get("displayName"))
  const results: UploadImageResult[] = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const displayName =
      files.length === 1
        ? displayNameSingle ?? (displayNamesParsed[i] || null)
        : displayNamesParsed[i] || null

    const result = await uploadImageFileCore(supabase, userId, file, {
      displayName,
      category,
    })
    results.push(result)
    if (result.error) {
      return { results, error: result.error }
    }
  }

  return { results, error: null }
}
