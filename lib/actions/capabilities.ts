"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createCapability(data: {
  name: string
  description: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: capability, error } = await supabase
    .from('capabilities')
    // @ts-ignore
    .insert({ ...data, updated_by: user.id })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  return { data: capability, error: null }
}

export async function updateCapability(id: string, data: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: capability, error } = await supabase
    .from('capabilities')
    // @ts-ignore
    .update({ ...data, updated_by: user.id })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  return { data: capability, error: null }
}

export async function deleteCapability(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.from('capabilities').delete().eq('id', id)
  if (error) return { error: error.message }
  
  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  return { error: null }
}
