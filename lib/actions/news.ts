"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createNewsItem(data: {
  title: string
  summary: string | null
  content: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  published_at: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { published_at, ...rest } = data
  const slug =
    rest.title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '') || 'news'
  const uniqueSlug = `${slug}-${Date.now()}`
  const row = {
    ...rest,
    slug: uniqueSlug,
    published_date: published_at,
    updated_by: user.id,
  }

  const { data: newsItem, error } = await supabase
    .from('news_items')
    .insert(row)
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/admin/news')
  revalidatePath('/news')
  revalidatePath('/')
  return { data: newsItem, error: null }
}

export async function updateNewsItem(id: string, data: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { published_at, ...rest } = data
  const row = {
    ...rest,
    ...(published_at !== undefined && { published_date: published_at }),
    updated_by: user.id,
  }
  delete (row as any).published_at

  const { data: newsItem, error } = await supabase
    .from('news_items')
    .update(row)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/admin/news')
  revalidatePath('/news')
  revalidatePath('/')
  return { data: newsItem, error: null }
}

export async function deleteNewsItem(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.from('news_items').delete().eq('id', id)
  if (error) return { error: error.message }
  
  revalidatePath('/admin/news')
  revalidatePath('/news')
  revalidatePath('/')
  return { error: null }
}
