import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import AdminDashboardClient from "@/components/admin/AdminDashboardClient"

export const dynamic = "force-dynamic"

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get entity counts and themes (for Quick Add Project dialog)
  const [
    themesCountRes,
    themesListRes,
    projectsRes,
    peopleRes,
    pubsRes,
    capsRes,
    newsRes,
  ] = await Promise.all([
    supabase.from("themes").select("*", { count: "exact", head: true }),
    supabase.from("themes").select("id, name").order("name", { ascending: true }),
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("people").select("*", { count: "exact", head: true }),
    supabase.from("publications").select("*", { count: "exact", head: true }),
    supabase.from("capabilities").select("*", { count: "exact", head: true }),
    supabase.from("news_items").select("*", { count: "exact", head: true }),
  ])

  const counts = {
    themes: themesCountRes.count || 0,
    projects: projectsRes.count || 0,
    people: peopleRes.count || 0,
    publications: pubsRes.count || 0,
    capabilities: capsRes.count || 0,
    news: newsRes.count || 0,
  }

  const themes = (themesListRes.data || []).map((t) => ({
    id: t.id,
    name: t.name,
  }))

  return (
    <AdminDashboardClient
      counts={counts}
      themes={themes}
      userEmail={user.email || ""}
    />
  )
}
