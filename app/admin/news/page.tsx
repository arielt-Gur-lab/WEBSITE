import { createClient } from "@/lib/supabase/server"
import NewsClient from "@/components/news/NewsClient"

export const dynamic = 'force-dynamic'

export default async function AdminNewsPage() {
  const supabase = await createClient()
  
  // Fetch all news items, sorted by published date (newest first)
  const { data } = await supabase
    .from('news_items')
    .select('*')
    .order('published_date', { ascending: false })

  const rawItems = (data || []) as Array<Record<string, unknown>>
  const newsItems = rawItems.map((item) => ({
    ...item,
    published_at: (item.published_date ?? item.published_at ?? "") as string,
  })) as Array<{
    id: string
    title: string
    summary: string | null
    content: string | null
    published_at: string
    image_url: string | null
    created_at: string
    updated_at: string
    linked_project_id?: string | null
  }>

  const { data: projects } = await supabase
    .from('projects')
    .select('id, title')
    .order('title', { ascending: true })

  return <NewsClient initialNewsItems={newsItems} projects={projects || []} />
}
