import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getSiteSettings } from "@/lib/db/queries"
import AdminDashboardClient from "@/components/admin/AdminDashboardClient"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { getPendingDeletionRequests } from "@/lib/actions/deletion-requests"

export const dynamic = "force-dynamic"

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const auth = await getAdminAuth()

  let partnerProjects: { id: string; title: string; slug: string }[] = []
  let ownedProjects: { id: string; title: string; slug: string }[] = []
  if (auth?.role === "lab_partner" && auth.allowedProjectIds?.length) {
    const { data } = await supabase
      .from("projects")
      .select("id, title, slug")
      .in("id", auth.allowedProjectIds)
    partnerProjects = (data || []) as { id: string; title: string; slug: string }[]
  }
  if (auth?.role === "assistant_admin" && auth.allowedProjectIds?.length) {
    const { data } = await supabase
      .from("projects")
      .select("id, title, slug")
      .in("id", auth.allowedProjectIds)
    ownedProjects = (data || []) as { id: string; title: string; slug: string }[]
  }

  const pendingDeletionRequests =
    auth?.role === "admin" ? await getPendingDeletionRequests() : []

  const [
    themesCountRes,
    themesListRes,
    projectsRes,
    peopleRes,
    pubsRes,
    capsRes,
    newsRes,
    siteSettings,
  ] = await Promise.all([
    supabase.from("themes").select("*", { count: "exact", head: true }),
    supabase.from("themes").select("id, name").order("name", { ascending: true }),
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("people").select("*", { count: "exact", head: true }),
    supabase.from("publications").select("*", { count: "exact", head: true }),
    supabase.from("capabilities").select("*", { count: "exact", head: true }),
    supabase.from("news_items").select("*", { count: "exact", head: true }),
    getSiteSettings().catch(() => ({})),
  ])

  const counts = {
    themes: themesCountRes.count || 0,
    projects: projectsRes.count || 0,
    people: peopleRes.count || 0,
    publications: pubsRes.count || 0,
    capabilities: capsRes.count || 0,
    news: newsRes.count || 0,
  }

  const themesData = (themesListRes.data || []) as { id: string; name: string }[]
  const themes = themesData.map((t) => ({ id: t.id, name: t.name }))

  const { data: peopleData } = await supabase
    .from("people")
    .select("id, first_name, last_name, slug")
    .order("first_name", { ascending: true })
  const people = ((peopleData || []) as Array<{ id: string; first_name: string; last_name: string; slug: string }>).map((p) => ({
    id: p.id,
    first_name: p.first_name,
    last_name: p.last_name,
    slug: p.slug,
  }))

  return (
    <AdminDashboardClient
      adminAuth={auth}
      counts={counts}
      themes={themes}
      people={people}
      partnerProjects={partnerProjects}
      ownedProjects={ownedProjects}
      pendingDeletionRequests={pendingDeletionRequests}
      userEmail={user.email || ""}
      siteSettings={siteSettings || {}}
    />
  )
}
