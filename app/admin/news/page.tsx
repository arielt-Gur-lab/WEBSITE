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

  const newsItems = (data || []).map((item: any) => ({
    ...item,
    published_at: item.published_date ?? item.published_at,
  }))

  return <NewsClient initialNewsItems={newsItems} />
}
