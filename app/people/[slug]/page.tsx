import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import ShareButtons from "@/components/shared/ShareButtons"
import { getPersonBySlug, getProjectsForPerson } from "@/lib/db/queries"
import { Button } from "@/components/ui/button"
import { ExternalLink, ArrowLeft } from "lucide-react"
import { getSafeSocialUrl } from "@/lib/utils/url"
import {
  getProfileDisplayName,
  getProfileSubtitle,
  RELATIONSHIP_ROLE_SINGULAR,
  RELATIONSHIP_ROLES,
  LAB_ROLE_LABELS,
  isLabStaffMember,
} from "@/lib/constants/people"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const person = await getPersonBySlug(slug)
  if (!person) return { title: "People" }

  const name = getProfileDisplayName({
    entity_type: (person.entity_type ?? "person") as "person" | "organization",
    display_name: person.display_name,
    first_name: person.first_name,
    last_name: person.last_name,
  })

  const description =
    person.bio?.replace(/\s+/g, " ").slice(0, 160) ||
    getProfileSubtitle(person as Parameters<typeof getProfileSubtitle>[0]) ||
    undefined

  return {
    title: `${name} | People`,
    description,
  }
}

export default async function PersonProfilePage({ params }: PageProps) {
  const { slug } = await params
  const person = await getPersonBySlug(slug)
  if (!person) notFound()

  const isOrganization = (person.entity_type ?? "person") === "organization"
  const name = getProfileDisplayName({
    entity_type: (person.entity_type ?? "person") as "person" | "organization",
    display_name: person.display_name,
    first_name: person.first_name,
    last_name: person.last_name,
  })
  const subtitle = person.professional_title?.trim() || null
  const relatedProjects = await getProjectsForPerson(person.id)
  const showProjectRoleHeadings = !isLabStaffMember(person)

  const linkedin = getSafeSocialUrl(person.linkedin_url)
  const researchgate = getSafeSocialUrl(person.researchgate_url)
  const googlescholar = getSafeSocialUrl(person.googlescholar_url)

  const projectsByRole = RELATIONSHIP_ROLES.reduce((acc, role) => {
    acc[role] = relatedProjects.filter((item) => item.relationship_role === role)
    return acc
  }, {} as Record<string, typeof relatedProjects>)

  return (
    <>
      <ContentSection className="border-b bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" size="sm" asChild className="mb-8 -ml-2">
            <Link
              href="/people"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to People
            </Link>
          </Button>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="shrink-0">
              <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-xl overflow-hidden bg-muted shadow-md mx-auto md:mx-0">
                {person.image_url ? (
                  <Image
                    src={person.image_url}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="224px"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl text-muted-foreground">
                    {isOrganization ? name.slice(0, 2).toUpperCase() : `${person.first_name?.[0] ?? ""}${person.last_name?.[0] ?? ""}`}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <div>
                  <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                    {name}
                  </h1>
                  {subtitle && (
                    <p className="text-lg text-muted-foreground mt-2">{subtitle}</p>
                  )}
                  {!isOrganization && (person.lab_role || person.joined_year || person.left_year) && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {!subtitle && person.lab_role
                        ? `${LAB_ROLE_LABELS[person.lab_role] ?? person.lab_role}`
                        : null}
                      {person.joined_year
                        ? `${!subtitle && person.lab_role ? " · " : ""}Joined ${person.joined_year}`
                        : ""}
                      {person.left_year ? `–${person.left_year}` : ""}
                    </p>
                  )}
                </div>
                <ShareButtons title={name} url={`${BASE_URL}/people/${slug}`} />
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                {person.email && (
                  <a href={`mailto:${person.email}`} className="text-primary hover:underline">
                    {person.email}
                  </a>
                )}
                {person.phone && (
                  <a href={`tel:${person.phone}`} className="text-primary hover:underline">
                    {person.phone}
                  </a>
                )}
                {person.orcid && (
                  <a
                    href={`https://orcid.org/${person.orcid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    ORCID <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    {isOrganization ? "Website" : "LinkedIn"} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {researchgate && (
                  <a
                    href={researchgate}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    ResearchGate <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {googlescholar && (
                  <a
                    href={googlescholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Google Scholar <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {person.bio && (
            <div className="prose prose-lg dark:prose-invert max-w-none mt-8">
              <MarkdownContent className="text-foreground">{person.bio}</MarkdownContent>
            </div>
          )}
        </div>
      </ContentSection>

      {relatedProjects.length > 0 && (
        <ContentSection>
          <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="font-serif text-2xl font-bold">Related Projects</h2>
            {showProjectRoleHeadings ? (
              RELATIONSHIP_ROLES.map((role) => {
                const items = projectsByRole[role]
                if (!items.length) return null
                return (
                  <div key={role}>
                    <h3 className="text-lg font-semibold mb-3">{RELATIONSHIP_ROLE_SINGULAR[role]}</h3>
                    <ul className="space-y-2">
                      {items.map((item) => (
                        <li key={`${item.project.id}-${role}`} className="text-sm">
                          <Link href={`/projects/${item.project.slug}`} className="text-primary hover:underline font-medium">
                            {item.project.title}
                          </Link>
                          {item.relationship_title && (
                            <span className="text-muted-foreground"> — {item.relationship_title}</span>
                          )}
                          {item.relationship_note && (
                            <p className="text-muted-foreground mt-0.5">{item.relationship_note}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })
            ) : (
              <ul className="space-y-2">
                {relatedProjects.map((item) => (
                  <li key={item.project.id} className="text-sm">
                    <Link href={`/projects/${item.project.slug}`} className="text-primary hover:underline font-medium">
                      {item.project.title}
                    </Link>
                    {item.relationship_title && (
                      <span className="text-muted-foreground"> — {item.relationship_title}</span>
                    )}
                    {item.relationship_note && (
                      <p className="text-muted-foreground mt-0.5">{item.relationship_note}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ContentSection>
      )}
    </>
  )
}
