"use client"

import Image from "next/image"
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
  start_date?: string | null
  end_date?: string | null
  image_url: string | null
  theme?: { name: string } | null
  themes?: { id: string; name: string }[]
}

export function getStatusColor(status: string) {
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

interface ProjectCardProps {
  project: ProjectWithTheme
  className?: string
  imageSizes?: string
  showReadMore?: boolean
  largeTitleArea?: boolean
}

export function ProjectCard({
  project,
  className,
  imageSizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  showReadMore = true,
  largeTitleArea = false,
}: ProjectCardProps) {
  return (
    <Card
      className={cn(
        "overflow-hidden relative aspect-[4/3] border shadow-sm hover:shadow-md transition-shadow cursor-pointer group",
        className
      )}
    >
      <div className="absolute inset-0">
        {project.image_url ? (
          <Image
            src={project.image_url}
            alt=""
            fill
            className="object-cover"
            sizes={imageSizes}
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

      <div className="absolute top-0 left-0 right-0 bg-white/70 group-hover:bg-white transition-colors px-4 py-3 flex items-center justify-between">
        <Badge className={cn("capitalize", getStatusColor(project.status))}>
          {project.status}
        </Badge>
        {showReadMore && (
          <span className="inline-flex items-center gap-1.5 text-base font-medium text-primary group-hover:underline">
            Read more
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </span>
        )}
      </div>

      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 bg-white/85 group-hover:bg-white transition-colors px-4 flex items-center",
          largeTitleArea ? "py-5 min-h-[6.5rem]" : "py-3"
        )}
      >
        <h3
          className="text-xl font-semibold font-sans text-foreground leading-snug break-words line-clamp-3"
          title={project.title}
        >
          {project.title}
        </h3>
      </div>
    </Card>
  )
}
