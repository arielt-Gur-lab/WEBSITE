import { createClient } from "@/lib/supabase/server"
import ProjectsClient from "@/components/projects/ProjectsClient"
import { getThemes } from "@/lib/db/queries"

export const dynamic = 'force-dynamic'

export default async function AdminProjectsPage() {
  const supabase = await createClient()
  const [projectsRes, themes] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('title', { ascending: true }),
    getThemes(),
  ])
  const projects = (projectsRes.data || []) as Record<string, unknown>[]
  const themeById = new Map(themes.map((t) => [t.id, t]))
  const projectsWithTheme = projects.map((p) => {
    const theme = p.theme_id ? (themeById.get(p.theme_id as string) ?? null) : null
    return { ...p, theme }
  })

  return <ProjectsClient initialProjects={projectsWithTheme as any} />
}
