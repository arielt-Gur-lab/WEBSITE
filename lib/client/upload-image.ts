"use client"

import type { UploadImageResult } from "@/lib/storage/image-upload-core"

export type UploadApiResponse = UploadImageResult & {
  results?: UploadImageResult[]
}

async function readUploadError(response: Response): Promise<string> {
  const fallback = `Upload failed (${response.status})`
  try {
    const text = await response.text()
    if (!text.trim()) return fallback
    try {
      const payload = JSON.parse(text) as { error?: string | null }
      if (payload.error?.trim()) return payload.error.trim()
    } catch {
      if (text.length < 200) return text
    }
    return fallback
  } catch {
    return fallback
  }
}

export async function postImageUpload(
  formData: FormData
): Promise<UploadApiResponse> {
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    const error = await readUploadError(response)
    return {
      id: null,
      url: null,
      displayName: null,
      error,
    }
  }

  try {
    return (await response.json()) as UploadApiResponse
  } catch {
    return {
      id: null,
      url: null,
      displayName: null,
      error: "Invalid server response",
    }
  }
}

export async function postMultipleImageUploads(
  items: { file: File; displayName: string }[],
  category: string
): Promise<{ results: UploadImageResult[]; error: string | null }> {
  if (items.length === 0) {
    return { results: [], error: "No files selected" }
  }

  if (items.length > 1 && !category.trim()) {
    return {
      results: [],
      error: "Category is required when uploading multiple images",
    }
  }

  const results: UploadImageResult[] = []

  for (const item of items) {
    const formData = new FormData()
    formData.append("file", item.file)
    if (item.displayName.trim()) {
      formData.append("displayName", item.displayName.trim())
    }
    if (category.trim()) {
      formData.append("category", category.trim())
    }

    const result = await postImageUpload(formData)
    results.push(result)

    if (result.error || !result.url) {
      const label = item.displayName.trim() || item.file.name
      return {
        results,
        error: result.error ?? `Failed to upload "${label}"`,
      }
    }
  }

  return { results, error: null }
}
