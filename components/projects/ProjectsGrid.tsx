"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FlaskConical, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

export type ProjectStatus = "active" | "completed" | "paused"

export interface ProjectWithTheme {
  id: string
  slug: string
  title: string
  description: string | null
  status: ProjectStatus
  start_date: string | null
  end_date: string | null
  image_url: string | null
  theme?: { name: string } | null
}

interface ProjectsGridProps {
  projects: ProjectWithTheme[]
}

const STATUS_OPTIONS: { value: "all" | ProjectStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "paused", label: "Paused" },
]

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
    case "completed":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800"
    case "paused":
      return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800"
    default:
      return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-800"
  }
}

export default function ProjectsGrid({ projects }: ProjectsGridProps) {
  const [filter, setFilter] = useState<"all" | ProjectStatus>("all")

  const filtered =
    filter === "all"
      ? projects
      : projects.filter((p) => p.status === filter)

  return (
    <section aria-labelledby="projects-heading">
      <h2 id="projects-heading" className="sr-only">
        Research projects
      </h2>

      {/* Filter tabs */}
      <div
        className="flex flex-wrap gap-2 mb-8"
        role="tablist"
        aria-label="Filter projects by status"
      >
        {STATUS_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => setFilter(value)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              filter === value
                ? "bg-primary text-primary-foreground"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Card grid: 1 col mobile, 2 tablet, 3 desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {filtered.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-12">
            No projects in this category.
          </p>
        ) : (
          filtered.map((project, index) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className={cn(
                  "block no-underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg",
                  "animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
              <Card
                className="overflow-hidden relative aspect-[4/3] border shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
              >
                {/* Image or placeholder */}
                <div className="absolute inset-0">
                  {project.image_url ? (
                    <Image
                      src={project.image_url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20"
                      aria-hidden
                    >
                      <FlaskConical className="h-12 w-12 text-primary/40" />
                    </div>
                  )}
                </div>

                {/* Top overlay: status + Read more */}
                <div className="absolute top-0 left-0 right-0 bg-white/70 group-hover:bg-white transition-colors px-4 py-3 flex items-center justify-between">
                  <Badge className={cn("capitalize", getStatusColor(project.status))}>
                    {project.status}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 text-base font-medium text-primary group-hover:underline">
                    Read more
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                  </span>
                </div>

                {/* Bottom overlay: title */}
                <div className="absolute bottom-0 left-0 right-0 bg-white/85 group-hover:bg-white transition-colors px-4 py-3">
                  <h3 className="text-xl font-semibold font-sans text-foreground leading-snug break-words">
                    {project.title}
                  </h3>
                </div>
              </Card>
              </Link>
          ))
        )}
      </div>
    </section>
  )
}
