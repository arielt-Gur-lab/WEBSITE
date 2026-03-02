import { createClient } from "@/lib/supabase/server"
import ProjectsClient from "@/components/projects/ProjectsClient"

export const dynamic = 'force-dynamic'

export default async function AdminProjectsPage() {
  const supabase = await createClient()
  
  const { data: projects } = await supabase
    .from('projects')
    .select(`*, theme:themes(id, name)`)
    .order('display_order', { ascending: true })
    .order('title', { ascending: true })

  return <ProjectsClient initialProjects={projects || []} />
}
