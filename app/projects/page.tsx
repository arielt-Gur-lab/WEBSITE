import { Suspense } from "react"
import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { getProjects, getThemes } from "@/lib/db/queries"
import ProjectsPageClient from "@/components/projects/ProjectsPageClient"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Projects | Plant Pathology Lab",
  description:
    "Current and completed research projects addressing key challenges in plant pathology.",
}

export default async function ProjectsPage() {
  const [projects, themes] = await Promise.all([
    getProjects(),
    getThemes(),
  ])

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
          <Suspense fallback={<div className="min-h-[400px] animate-pulse rounded-lg bg-muted/30" />}>
            <ProjectsPageClient projects={projects} themes={themes} />
          </Suspense>
        )}
      </ContentSection>
    </>
  )
}
