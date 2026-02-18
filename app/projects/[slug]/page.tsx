import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { getProjectBySlug } from "@/lib/db/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, FlaskConical } from "lucide-react"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return { title: "Projects" }
  return {
    title: `${project.title} | Projects`,
    description: project.description?.replace(/\s+/g, " ").slice(0, 160) || undefined,
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-700 dark:text-green-400"
    case "completed":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
    case "paused":
      return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
    default:
      return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  const startYear = project.start_date ? new Date(project.start_date).getFullYear() : null
  const endYear = project.end_date ? new Date(project.end_date).getFullYear() : null
  const durationLabel =
    startYear && endYear
      ? `${startYear} — ${endYear}`
      : startYear
        ? `Started ${startYear}`
        : null

  return (
    <>
      <ContentSection className="border-b bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" size="sm" asChild className="mb-8 -ml-2">
            <Link
              href="/projects"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to Projects
            </Link>
          </Button>

          {project.theme && (
            <p className="text-sm text-primary font-medium mb-2 flex items-center gap-2">
              <FlaskConical className="h-4 w-4" aria-hidden />
              {project.theme.name}
            </p>
          )}

          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4 text-foreground">
            {project.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm mb-6">
            <Badge className={getStatusColor(project.status)}>
              Status: {project.status}
            </Badge>
            {durationLabel && (
              <span className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" aria-hidden />
                <time dateTime={project.start_date || undefined}>{durationLabel}</time>
              </span>
            )}
          </div>

          {project.image_url && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8 shadow-md">
              <Image
                src={project.image_url}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
                priority
              />
            </div>
          )}

          {project.description && (
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent>{project.description}</MarkdownContent>
            </div>
          )}

          {project.funding && (
            <p className="mt-6 text-sm text-muted-foreground">
              <strong className="text-foreground">Funding:</strong> {project.funding}
            </p>
          )}
        </div>
      </ContentSection>
    </>
  )
}
