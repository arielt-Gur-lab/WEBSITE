import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getNewsItemByIdForAdmin } from "@/lib/db/queries"
import NewsEditPageClient from "@/components/news/NewsEditPageClient"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminNewsEditPage({ params }: PageProps) {
  const { id } = await params

  const supabase = await createClient()
  const [newsItem, projectsRes] = await Promise.all([
    getNewsItemByIdForAdmin(id),
    supabase.from("projects").select("id, title").order("title", { ascending: true }),
  ])

  if (!newsItem) notFound()

  const projects = (projectsRes.data || []) as { id: string; title: string }[]

  return (
    <NewsEditPageClient
      newsItem={newsItem}
      projects={projects}
    />
  )
}
