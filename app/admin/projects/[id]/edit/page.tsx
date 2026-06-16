import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getProjectByIdForAdmin,
  getProjectPersonLinks,
  getProjectThemeIds,
  getGalleryImagesByProjectId,
} from "@/lib/db/queries"
import ProjectEditPageClient from "@/components/projects/ProjectEditPageClient"
import { getAdminAuth, canAccessProject } from "@/lib/auth/admin-roles"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminProjectEditPage({ params }: PageProps) {
  const { id } = await params
  const auth = await getAdminAuth()
  if (!canAccessProject(auth, id)) notFound()

  const [project, personLinks, themeIds, projectImages] = await Promise.all([
    getProjectByIdForAdmin(id),
    getProjectPersonLinks(id),
    getProjectThemeIds(id),
    getGalleryImagesByProjectId(id),
  ])
  if (!project) notFound()

  const supabase = await createClient()
  const { data: themes } = await supabase
    .from("themes")
    .select("id, name")
    .order("name", { ascending: true })

  const { data: people } = await supabase
    .from("people")
    .select("id, entity_type, organization_kind, display_name, first_name, last_name, slug, image_url")
    .order("entity_type", { ascending: true })
    .order("first_name", { ascending: true })

  return (
    <ProjectEditPageClient
      project={project}
      themes={themes || []}
      people={people || []}
      initialPersonLinks={personLinks || []}
      initialThemeIds={themeIds || []}
      projectImages={projectImages}
    />
  )
}
