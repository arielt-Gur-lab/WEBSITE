import Image from "next/image"
import Link from "next/link"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import ShareButtons from "@/components/shared/ShareButtons"
import AdminEditShortcut from "@/components/admin/AdminEditShortcut"
import ProfileContactLinks from "@/components/people/ProfileContactLinks"
import type { PersonProjectLink, ProfileAffiliation } from "@/lib/db/queries"
import type { Database } from "@/lib/types/database"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import {
  getProfileDisplayName,
  getProfilePath,
  getProfilePublicUrl,
  RELATIONSHIP_ROLE_SINGULAR,
  RELATIONSHIP_ROLES,
  LAB_ROLE_LABELS,
  isLabStaffMember,
  type PersonProfileRow,
} from "@/lib/constants/people"

type PeopleRow = Database["public"]["Tables"]["people"]["Row"]

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

type ProfilePageViewProps = {
  profile: PeopleRow
  relatedProjects: PersonProjectLink[]
  affiliation?: ProfileAffiliation | null
  backHref?: string
  backLabel?: string
}

export default function ProfilePageView({
  profile,
  relatedProjects,
  affiliation = null,
  backHref = "/people",
  backLabel = "Back to People",
}: ProfilePageViewProps) {
  const isOrganization = (profile.entity_type ?? "person") === "organization"
  const name = getProfileDisplayName(profile as PersonProfileRow)
  const subtitle = profile.professional_title?.trim() || null
  const showProjectRoleHeadings = !isLabStaffMember(profile as PersonProfileRow)

  const projectsByRole = RELATIONSHIP_ROLES.reduce((acc, role) => {
    acc[role] = relatedProjects.filter((item) => item.relationship_role === role)
    return acc
  }, {} as Record<string, PersonProjectLink[]>)

  return (
    <>
      <ContentSection className="border-b bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" size="sm" asChild className="mb-8 -ml-2">
            <Link
              href={backHref}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {backLabel}
            </Link>
          </Button>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="shrink-0">
              <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-xl overflow-hidden bg-muted shadow-md mx-auto md:mx-0">
                {profile.image_url ? (
                  <Image
                    src={profile.image_url}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="224px"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl text-muted-foreground">
                    {isOrganization
                      ? name.slice(0, 2).toUpperCase()
                      : `${profile.first_name?.[0] ?? ""}${profile.last_name?.[0] ?? ""}`}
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
                  {affiliation && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Affiliation:{" "}
                      <Link
                        href={getProfilePath({
                          entity_type: affiliation.entity_type as "person" | "organization",
                          organization_kind: affiliation.organization_kind,
                          slug: affiliation.slug,
                        })}
                        className="text-primary hover:underline"
                      >
                        {affiliation.display_name || "Organization"}
                      </Link>
                    </p>
                  )}
                  {!isOrganization && (profile.lab_role || profile.joined_year || profile.left_year) && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {!subtitle && profile.lab_role
                        ? `${LAB_ROLE_LABELS[profile.lab_role] ?? profile.lab_role}`
                        : null}
                      {profile.joined_year
                        ? `${!subtitle && profile.lab_role ? " · " : ""}Joined ${profile.joined_year}`
                        : ""}
                      {profile.left_year ? `–${profile.left_year}` : ""}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminEditShortcut href="/admin/people" label="Edit profile" />
                  <ShareButtons
                    title={name}
                    url={getProfilePublicUrl(profile as PersonProfileRow, BASE_URL)}
                  />
                </div>
              </div>

              <ProfileContactLinks profile={profile as PersonProfileRow} />
            </div>
          </div>

          {profile.bio && (
            <div className="prose prose-lg dark:prose-invert max-w-none mt-8">
              <MarkdownContent className="text-foreground">{profile.bio}</MarkdownContent>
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
                          <Link
                            href={`/projects/${item.project.slug}`}
                            className="text-primary hover:underline font-medium"
                          >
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
                    <Link
                      href={`/projects/${item.project.slug}`}
                      className="text-primary hover:underline font-medium"
                    >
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
