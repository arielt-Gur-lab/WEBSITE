import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import ShareButtons from "@/components/shared/ShareButtons"
import {
  getProjectBySlug,
  getProjectPeople,
  getProjectPublications,
  getNewsItemsByProjectId,
  getGalleryImagesByProjectId,
} from "@/lib/db/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, ExternalLink, FlaskConical, BookOpen, Users, Newspaper, Images } from "lucide-react"
import GalleryGrid from "@/components/gallery/GalleryGrid"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return { title: "Projects" }
  const description =
    project.intro_text?.replace(/\s+/g, " ").slice(0, 160) ||
    project.description?.replace(/\s+/g, " ").slice(0, 160) ||
    undefined
  return {
    title: `${project.title} | Projects`,
    description,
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

  const [team, publications, news, projectImages] = await Promise.all([
    getProjectPeople(project.id),
    getProjectPublications(project.id),
    getNewsItemsByProjectId(project.id),
    getGalleryImagesByProjectId(project.id),
  ])

  const startYear = project.start_date ? new Date(project.start_date).getFullYear() : null
  const endYear = project.end_date ? new Date(project.end_date).getFullYear() : null
  const durationLabel =
    startYear && endYear
      ? `${startYear} — ${endYear}`
      : startYear
        ? `Started ${startYear}`
        : null

  const hasCta =
    project.cta_heading ||
    project.cta_text ||
    (project.cta_button_label && project.cta_button_url)

  return (
    <>
      <ContentSection className="border-b bg-muted/30">
        <div className="max-w-6xl mx-auto">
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

          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
              {project.title}
            </h1>
            <ShareButtons
              title={project.title}
              url={`${BASE_URL}/projects/${slug}`}
            />
          </div>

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

          {project.intro_text && (
            <div className="text-lg text-muted-foreground mb-6">
              <MarkdownContent>{project.intro_text}</MarkdownContent>
            </div>
          )}

          {project.image_url && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8 shadow-md">
              <Image
                src={project.image_url}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(max-width: 1152px) 100vw, 1152px"
                priority
              />
            </div>
          )}

          {(project.content || project.description) && (
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent className="text-foreground">
                {project.content || project.description || ""}
              </MarkdownContent>
            </div>
          )}

          {project.findings && (
            <div className="mt-8 pt-8 border-t">
              <h2 className="text-xl font-semibold mb-4 text-foreground">Findings so far</h2>
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <MarkdownContent className="text-foreground">
                  {project.findings}
                </MarkdownContent>
              </div>
            </div>
          )}

          {(project.external_url || project.grant_url) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.external_url && (
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={project.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    Learn more
                  </Link>
                </Button>
              )}
              {project.grant_url && (
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={project.grant_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    Grant page
                  </Link>
                </Button>
              )}
            </div>
          )}

          {project.funding && (
            <p className="mt-6 text-sm text-muted-foreground">
              <strong className="text-foreground">Funding:</strong> {project.funding}
            </p>
          )}
        </div>
      </ContentSection>

      {projectImages.length > 0 && (
        <ContentSection>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
              <Images className="h-5 w-5" aria-hidden />
              Project images
            </h2>
            <GalleryGrid images={projectImages} showCategoryFilter={false} />
          </div>
        </ContentSection>
      )}

      {team.length > 0 && (
        <ContentSection>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
              <Users className="h-5 w-5" aria-hidden />
              Team
            </h2>
            <div className="flex flex-wrap gap-3">
              {team.map((person) => (
                <Link
                  key={person.id}
                  href={`/people/${person.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm transition-colors hover:bg-muted"
                >
                  {person.image_url && (
                    <span
                      className="h-8 w-8 shrink-0 rounded-full bg-muted bg-cover bg-center"
                      style={{ backgroundImage: `url(${person.image_url})` }}
                    />
                  )}
                  {person.first_name} {person.last_name}
                </Link>
              ))}
            </div>
          </div>
        </ContentSection>
      )}

      {publications.length > 0 && (
        <ContentSection>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
              <BookOpen className="h-5 w-5" aria-hidden />
              Related Publications
            </h2>
            <ul className="space-y-2">
              {publications.map((pub) => (
                <li key={pub.id}>
                  <Link
                    href={pub.doi ? `https://doi.org/${pub.doi}` : "/publications"}
                    target={pub.doi ? "_blank" : undefined}
                    rel={pub.doi ? "noopener noreferrer" : undefined}
                    className="text-primary hover:underline"
                  >
                    {pub.title}
                  </Link>
                  <span className="text-muted-foreground text-sm ml-2">
                    ({pub.authors?.slice(0, 3).join(", ")}
                    {pub.authors && pub.authors.length > 3 ? " et al." : ""} — {pub.year})
                  </span>
                </li>
              ))}
            </ul>
            <Button variant="link" asChild className="mt-2 -ml-2">
              <Link href="/publications">View all publications →</Link>
            </Button>
          </div>
        </ContentSection>
      )}

      {news.length > 0 && (
        <ContentSection>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
              <Newspaper className="h-5 w-5" aria-hidden />
              Project News
            </h2>
            <ul className="space-y-2">
              {news.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/news/${item.slug}`}
                    className="text-primary hover:underline"
                  >
                    {item.title}
                  </Link>
                  <span className="text-muted-foreground text-sm ml-2">
                    ({new Date(item.published_date).toLocaleDateString()})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ContentSection>
      )}

      {hasCta && (
        <ContentSection>
          <div className="max-w-6xl mx-auto rounded-xl border bg-card p-8">
            {project.cta_heading && (
              <h2 className="text-xl font-semibold mb-3 text-foreground">
                {project.cta_heading}
              </h2>
            )}
            {project.cta_text && (
              <p className="text-muted-foreground mb-6">{project.cta_text}</p>
            )}
            {project.cta_button_label && project.cta_button_url && (
              <Button asChild>
                <Link
                  href={project.cta_button_url}
                  target={
                    project.cta_button_url.startsWith("mailto:") ||
                    project.cta_button_url.startsWith("http")
                      ? "_blank"
                      : undefined
                  }
                  rel={
                    project.cta_button_url.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                >
                  {project.cta_button_label}
                </Link>
              </Button>
            )}
          </div>
        </ContentSection>
      )}
    </>
  )
}
