"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { updateGalleryImageSchema } from "@/lib/schemas/server-actions"

export async function createGalleryImage(data: {
  title: string
  description: string | null
  image_url: string
  thumbnail_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  category: string
  taken_date: string | null
  tags: string[]
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: galleryImage, error } = await supabase
    .from('gallery_images')
    // @ts-ignore
    .insert({ ...data, updated_by: user.id })
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: "create",
    entity_type: "gallery_image",
    entity_id: (galleryImage as { id?: string })?.id,
    entity_label: data.title,
    user,
  })

  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  return { data: galleryImage, error: null }
}

export async function updateGalleryImage(id: string, data: unknown) {
  const parsed = updateGalleryImageSchema.safeParse(data)
  if (!parsed.success) {
    return { error: 'Invalid gallery image data: ' + parsed.error.message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: galleryImage, error } = await supabase
    .from('gallery_images')
    // @ts-ignore
    .update({ ...parsed.data, updated_by: user.id })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: "update",
    entity_type: "gallery_image",
    entity_id: id,
    entity_label: (galleryImage as { title?: string })?.title ?? "",
    user,
  })

  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  return { data: galleryImage, error: null }
}

export async function deleteGalleryImage(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: existing } = await supabase.from('gallery_images').select('title').eq('id', id).single()
  const entityLabel = (existing as { title?: string } | null)?.title ?? `Gallery image ${id}`

  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) return { error: error.message }

  await logAdminAction({
    action: "delete",
    entity_type: "gallery_image",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })
  
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  return { error: null }
}
