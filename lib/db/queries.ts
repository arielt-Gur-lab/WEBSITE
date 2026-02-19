import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'

type NewsItemRow = Database['public']['Tables']['news_items']['Row']
export type NewsItemWithPublishedAt = Omit<NewsItemRow, 'published_date'> & { published_at: unknown }

export async function getThemes() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('themes')
    .select('*')
    .order('name', { ascending: true })
  
  return (data || []) as any[]
}

export async function getProjects() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select(`
      *,
      theme:themes(*)
    `)
    .order('title', { ascending: true })
  
  return (data || []) as any[]
}

export async function getProjectBySlug(slug: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select(`
      *,
      theme:themes(*)
    `)
    .eq('slug', slug)
    .maybeSingle()
  return data as any
}

export async function getPeople() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('people')
    .select('*')
    .order('first_name', { ascending: true })
  
  return (data || []) as any[]
}

export async function getPublications() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false })
    .order('created_at', { ascending: false })
  
  return (data || []) as any[]
}

export async function getCapabilities() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('capabilities')
    .select('*')
    .order('name', { ascending: true })
  
  return (data || []) as any[]
}

export async function getNewsItems() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('*')
    .order('published_date', { ascending: false })
  
  const items = (data || []) as any[]
  return items.map((item) => ({
    ...item,
    published_at: item.published_date ?? item.published_at,
  }))
}

export async function getNewsItemBySlug(slug: string): Promise<NewsItemWithPublishedAt | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('id, slug, title, summary, content, image_url, image_display_width, image_display_height, published_date, created_at, updated_at')
    .eq('slug', slug)
    .maybeSingle()
  if (!data) return null
  const d = data as Record<string, unknown>
  return {
    ...d,
    image_url: (d.image_url ?? null) as string | null,
    published_at: d.published_date ?? d.published_at,
  } as NewsItemWithPublishedAt
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  const supabase = await createClient()
  const { data } = await (supabase as any).from("site_settings").select("key, value")
  const out: Record<string, string> = {}
  for (const row of data || []) {
    out[row.key] = row.value ?? ""
  }
  return out
}

export async function getGalleryImages() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })
    .order('taken_date', { ascending: false })
  
  return (data || []) as any[]
}
