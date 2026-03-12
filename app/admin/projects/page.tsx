import { createClient } from "@/lib/supabase/server"
import ProjectsClient from "@/components/projects/ProjectsClient"
import { getThemes } from "@/lib/db/queries"
import { getAdminAuth } from "@/lib/auth/admin-roles"

export const dynamic = "force-dynamic"

export default async function AdminProjectsPage() {
  const supabase = await createClient()
  const auth = await getAdminAuth()
  const [projectsRes, themes] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
      .order("title", { ascending: true }),
    getThemes(),
  ])
  let projects = (projectsRes.data || []) as Record<string, unknown>[]
  if (auth?.role === "lab_partner" && auth.allowedProjectIds?.length) {
    projects = projects.filter((p) =>
      auth.allowedProjectIds!.includes(p.id as string)
    )
  }
  const themeById = new Map(themes.map((t) => [t.id, t]))
  const projectsWithTheme = projects.map((p) => {
    const theme = p.theme_id ? (themeById.get(p.theme_id as string) ?? null) : null
    return { ...p, theme }
  })
  const allowCreate = auth?.role === "admin" || auth?.role === "assistant_admin"

  return (
    <ProjectsClient
      initialProjects={projectsWithTheme as any}
      allowCreate={allowCreate}
    />
  )
}
