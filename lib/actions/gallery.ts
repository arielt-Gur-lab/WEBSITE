"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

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
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  return { data: galleryImage, error: null }
}

export async function updateGalleryImage(id: string, data: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: galleryImage, error } = await supabase
    .from('gallery_images')
    // @ts-ignore
    .update({ ...data, updated_by: user.id })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  return { data: galleryImage, error: null }
}

export async function deleteGalleryImage(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) return { error: error.message }
  
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  return { error: null }
}
