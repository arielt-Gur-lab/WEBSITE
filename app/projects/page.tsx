import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { getProjects } from "@/lib/db/queries"
import ProjectsGrid from "@/components/projects/ProjectsGrid"

export const revalidate = 3600

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <>
      <PageHeader
        title="Projects"
        description="Current and completed research projects addressing key challenges in plant pathology."
      />
      <ContentSection>
        {projects.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No projects available yet.
          </p>
        ) : (
          <ProjectsGrid projects={projects} />
        )}
      </ContentSection>
    </>
  )
}
