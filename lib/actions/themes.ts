"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createTheme(data: {
  name: string
  slug: string
  description: string | null
  icon: string | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: theme, error } = await supabase
    .from('themes')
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

  revalidatePath('/admin/themes')
  revalidatePath('/research')
  
  return { data: theme, error: null }
}

export async function updateTheme(id: string, data: {
  name?: string
  slug?: string
  description?: string | null
  icon?: string | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: theme, error } = await supabase
    .from('themes')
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

  revalidatePath('/admin/themes')
  revalidatePath('/research')
  
  return { data: theme, error: null }
}

export async function deleteTheme(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('themes')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/themes')
  revalidatePath('/research')
  
  return { error: null }
}
