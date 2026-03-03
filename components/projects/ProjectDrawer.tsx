"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, FlaskConical } from "lucide-react"
import { cn } from "@/lib/utils"

export type ProjectStatus = "active" | "completed" | "paused"

export interface ProjectForDrawer {
  id: string
  slug: string
  title: string
  description: string | null
  status: ProjectStatus
  image_url: string | null
  themes?: { id: string; name: string }[]
}

interface ProjectDrawerProps {
  project: ProjectForDrawer | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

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

export default function ProjectDrawer({
  project,
  open,
  onOpenChange,
}: ProjectDrawerProps) {
  if (!project) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="fixed right-0 top-0 h-full w-full max-w-md translate-x-0 translate-y-0 rounded-none border-l p-0 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right"
        onEscapeKeyDown={() => onOpenChange(false)}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          <DialogHeader className="p-6 pb-0 shrink-0">
            <DialogTitle className="sr-only">{project.title}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-1 flex-col gap-6 p-6">
            {/* Image */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
              {project.image_url ? (
                <Image
                  src={project.image_url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 28rem) 100vw, 28rem"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20"
                  aria-hidden
                >
                  <FlaskConical className="h-16 w-16 text-primary/40" />
                </div>
              )}
            </div>
            {/* Title + status */}
            <div>
              <h2 className="text-xl font-semibold leading-snug text-foreground mb-2">
                {project.title}
              </h2>
              <Badge className={cn("capitalize", getStatusColor(project.status))}>
                {project.status}
              </Badge>
              {project.themes && project.themes.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.themes.map((t) => (
                    <span
                      key={t.id}
                      className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                    >
                      {t.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {/* CTA */}
            <Button asChild className="w-full">
              <Link href={`/projects/${project.slug}`}>
                Open project page
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
