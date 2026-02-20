import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'

type ThemesRow = Database['public']['Tables']['themes']['Row']
type ProjectsRow = Database['public']['Tables']['projects']['Row']
type PeopleRow = Database['public']['Tables']['people']['Row']
type PublicationsRow = Database['public']['Tables']['publications']['Row']
type CapabilitiesRow = Database['public']['Tables']['capabilities']['Row']
type NewsItemRow = Database['public']['Tables']['news_items']['Row']

export type NewsItemWithPublishedAt = Omit<NewsItemRow, 'published_date'> & {
  published_at: string
}

export async function getThemes(): Promise<ThemesRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('themes')
    .select('*')
    .order('name', { ascending: true })
  return (data || []) as ThemesRow[]
}

export async function getProjects(): Promise<(ProjectsRow & { theme: ThemesRow | null })[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select(`
      *,
      theme:themes(*)
    `)
    .order('title', { ascending: true })
  return (data || []) as (ProjectsRow & { theme: ThemesRow | null })[]
}

export async function getProjectBySlug(
  slug: string
): Promise<(ProjectsRow & { theme: ThemesRow | null }) | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select(`
      *,
      theme:themes(*)
    `)
    .eq('slug', slug)
    .maybeSingle()
  return data as (ProjectsRow & { theme: ThemesRow | null }) | null
}

export async function getPeople(): Promise<PeopleRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('people')
    .select('*')
    .order('first_name', { ascending: true })
  return (data || []) as PeopleRow[]
}

export async function getPublications(): Promise<PublicationsRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false })
    .order('created_at', { ascending: false })
  return (data || []) as PublicationsRow[]
}

export async function getCapabilities(): Promise<CapabilitiesRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('capabilities')
    .select('*')
    .order('name', { ascending: true })
  return (data || []) as CapabilitiesRow[]
}

export async function getNewsItems(): Promise<NewsItemWithPublishedAt[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('*')
    .order('published_date', { ascending: false })
  const items = (data || []) as NewsItemRow[]
  return items.map((item) => ({
    ...item,
    published_at: item.published_date,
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
  const { data } = await supabase.from("site_settings").select("key, value")
  const out: Record<string, string> = {}
  for (const row of (data || []) as { key: string; value: string }[]) {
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
  // gallery_images not in generated Database types
  return (data || []) as any[]
}
