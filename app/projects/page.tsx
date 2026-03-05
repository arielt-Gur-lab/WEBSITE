import { Suspense } from "react"
import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { getProjects, getThemes, getSiteSettings } from "@/lib/db/queries"
import ProjectsPageClient from "@/components/projects/ProjectsPageClient"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Projects | Plant Pathology Lab",
  description:
    "Current and completed research projects addressing key challenges in plant pathology.",
}

const DEFAULT_THEME_BORDER = "#16a34a"
const DEFAULT_PROJECT_BORDER = "#2563eb"

export default async function ProjectsPage() {
  const [projects, themes, siteSettings] = await Promise.all([
    getProjects(),
    getThemes(),
    getSiteSettings().catch(() => ({})),
  ])
  const settings = (siteSettings || {}) as Record<string, string>
  const themeBorderColor = settings.network_theme_border_color || DEFAULT_THEME_BORDER
  const projectBorderColor = settings.network_project_border_color || DEFAULT_PROJECT_BORDER

  return (
    <>
      <PageHeader
        title="Projects"
        description="Current and completed research projects addressing key challenges in plant pathology."
      />
      <ContentSection innerClassName="max-w-7xl">
        {projects.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No projects available yet.
          </p>
        ) : (
          <Suspense fallback={<div className="min-h-[400px] animate-pulse rounded-lg bg-muted/30" />}>
            <ProjectsPageClient
            projects={projects}
            themes={themes}
            themeBorderColor={themeBorderColor}
            projectBorderColor={projectBorderColor}
          />
          </Suspense>
        )}
      </ContentSection>
    </>
  )
}
