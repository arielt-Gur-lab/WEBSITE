"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import {
  getUploadFileFromFormData,
  uploadImageFileCore,
  type UploadImageResult,
} from "@/lib/storage/image-upload-core"

export type { UploadImageResult }

export async function uploadImage(formData: FormData): Promise<UploadImageResult> {
  const auth = await getAdminAuth()
  if (!auth) return { id: null, url: null, displayName: null, error: "Not authorized" }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { id: null, url: null, displayName: null, error: "Not authenticated" }
  }

  const file = getUploadFileFromFormData(formData, "file")
  if (!file) {
    return { id: null, url: null, displayName: null, error: "No file provided" }
  }

  const displayNameRaw = formData.get("displayName")
  const categoryRaw = formData.get("category")
  const displayName =
    typeof displayNameRaw === "string" && displayNameRaw.trim()
      ? displayNameRaw.trim()
      : null
  const category =
    typeof categoryRaw === "string" && categoryRaw.trim()
      ? categoryRaw.trim()
      : null

  const result = await uploadImageFileCore(supabase, user.id, file, {
    displayName,
    category,
  })

  if (!result.error) {
    revalidatePath("/admin/images")
  }

  return result
}
