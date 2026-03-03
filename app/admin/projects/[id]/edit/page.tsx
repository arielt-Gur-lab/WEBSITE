import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getProjectByIdForAdmin,
  getProjectPersonIds,
  getProjectThemeIds,
} from "@/lib/db/queries"
import ProjectEditPageClient from "@/components/projects/ProjectEditPageClient"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminProjectEditPage({ params }: PageProps) {
  const { id } = await params

  const [project, teamIds, themeIds] = await Promise.all([
    getProjectByIdForAdmin(id),
    getProjectPersonIds(id),
    getProjectThemeIds(id),
  ])
  if (!project) notFound()

  const supabase = await createClient()
  const { data: themes } = await supabase
    .from("themes")
    .select("id, name")
    .order("name", { ascending: true })

  const { data: people } = await supabase
    .from("people")
    .select("id, first_name, last_name, slug, image_url")
    .order("first_name", { ascending: true })

  return (
    <ProjectEditPageClient
      project={project}
      themes={themes || []}
      people={people || []}
      initialPersonIds={teamIds || []}
      initialThemeIds={themeIds || []}
    />
  )
}
