"use client"

import type { UploadImageResult } from "@/lib/storage/image-upload-core"

type UploadApiResponse = UploadImageResult & {
  results?: UploadImageResult[]
}

export async function postImageUpload(
  formData: FormData
): Promise<UploadApiResponse> {
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  })

  let payload: UploadApiResponse & { error?: string | null } = {
    id: null,
    url: null,
    displayName: null,
    error: null,
  }

  try {
    payload = await response.json()
  } catch {
    return {
      id: null,
      url: null,
      displayName: null,
      error: response.ok ? "Invalid server response" : "Upload failed",
    }
  }

  if (!response.ok) {
    return {
      id: payload.id ?? null,
      url: payload.url ?? null,
      displayName: payload.displayName ?? null,
      error: payload.error ?? "Upload failed",
      results: payload.results,
    }
  }

  return payload
}
