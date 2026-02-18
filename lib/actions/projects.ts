"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createProject(data: {
  title: string
  slug: string
  description: string | null
  theme_id: string | null
  status: string
  start_date: string | null
  end_date: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: project, error } = await supabase
    .from('projects')
    // @ts-ignore - Supabase type generation issue
    .insert({
      ...data,
      updated_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  
  return { data: project, error: null }
}

export async function updateProject(id: string, data: {
  title?: string
  slug?: string
  description?: string | null
  theme_id?: string | null
  status?: string
  start_date?: string | null
  end_date?: string | null
  image_url?: string | null
  image_display_width?: number | null
  image_display_height?: number | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: project, error } = await supabase
    .from('projects')
    // @ts-ignore - Supabase type generation issue
    .update({
      ...data,
      updated_by: user.id,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  
  return { data: project, error: null }
}

export async function deleteProject(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  
  return { error: null }
}
