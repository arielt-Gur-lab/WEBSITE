"use client"

import Link from "next/link"
import { ProjectCard, type ProjectWithTheme, type ProjectStatus } from "@/components/projects/ProjectCard"

export type { ProjectWithTheme, ProjectStatus }

interface ProjectsGridProps {
  projects: ProjectWithTheme[]
  filterStatus?: "all" | ProjectStatus
  filterThemeId?: string | null
  filterQuery?: string
  onFilterStatus?: (v: "all" | ProjectStatus) => void
  onFilterTheme?: (v: string | null) => void
  onFilterQuery?: (v: string) => void
  themes?: { id: string; name: string }[]
  sectionTitle?: string
}

function ProjectCardRow({ project }: { project: ProjectWithTheme }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="block no-underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
    >
      <ProjectCard project={project} />
    </Link>
  )
}

export default function ProjectsGrid({
  projects,
  sectionTitle,
}: ProjectsGridProps) {
  return (
    <section aria-labelledby="projects-grid-heading">
      <h2 id="projects-grid-heading" className="sr-only">
        Research projects
      </h2>

      {sectionTitle && (
        <h3 className="text-lg font-semibold text-foreground mb-6">
          {sectionTitle}
        </h3>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {projects.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-12">
            No projects in this category.
          </p>
        ) : (
          projects.map((project) => (
            <ProjectCardRow key={project.id} project={project} />
          ))
        )}
      </div>
    </section>
  )
}
