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
  project_id?: string | null
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const projectId = data.project_id && data.project_id.trim() ? data.project_id : null
  const insertPayload = { ...data, project_id: projectId, updated_by: user.id }
  const { data: galleryImage, error } = await supabase
    .from('gallery_images')
    .insert(insertPayload as Record<string, unknown>)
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
  if (projectId) {
    const { data: proj } = await supabase.from('projects').select('slug').eq('id', projectId).single()
    if ((proj as { slug?: string } | null)?.slug) revalidatePath(`/projects/${(proj as { slug: string }).slug}`)
  }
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

  const updateData = { ...parsed.data, updated_by: user.id } as Record<string, unknown>
  if (updateData.project_id === '') updateData.project_id = null

  const { data: galleryImage, error } = await supabase
    .from('gallery_images')
    .update(updateData)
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
  const projectId = (galleryImage as { project_id?: string | null })?.project_id
  if (projectId) {
    const { data: proj } = await supabase.from('projects').select('slug').eq('id', projectId).single()
    if ((proj as { slug?: string } | null)?.slug) revalidatePath(`/projects/${(proj as { slug: string }).slug}`)
  }
  return { data: galleryImage, error: null }
}

export async function deleteGalleryImage(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: existing } = await supabase.from('gallery_images').select('title, project_id').eq('id', id).single()
  const entityLabel = (existing as { title?: string } | null)?.title ?? `Gallery image ${id}`
  const projectId = (existing as { project_id?: string | null } | null)?.project_id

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
  if (projectId) {
    const { data: proj } = await supabase.from('projects').select('slug').eq('id', projectId).single()
    if ((proj as { slug?: string } | null)?.slug) revalidatePath(`/projects/${(proj as { slug: string }).slug}`)
  }
  return { error: null }
}
