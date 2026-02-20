import { createClient } from "@/lib/supabase/server"
import ProjectsClient from "@/components/projects/ProjectsClient"

export const dynamic = 'force-dynamic'

export default async function AdminProjectsPage() {
  const supabase = await createClient()
  
  // Fetch all projects with theme relationship
  const { data: projects } = await supabase
    .from('projects')
    .select(`
      *,
      theme:themes(id, name)
    `)
    .order('title', { ascending: true })

  // Fetch all themes for the dropdown
  const { data: themes } = await supabase
    .from('themes')
    .select('id, name')
    .order('name', { ascending: true })

  // Fetch all people for the team selector
  const { data: people } = await supabase
    .from('people')
    .select('id, first_name, last_name, slug')
    .order('first_name', { ascending: true })

  return (
    <ProjectsClient
      initialProjects={projects || []}
      themes={themes || []}
      people={people || []}
    />
  )
}
