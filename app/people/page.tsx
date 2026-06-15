import type { Metadata } from "next"
import Link from "next/link"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink } from "lucide-react"
import { getPeople } from "@/lib/db/queries"
import { getSafeSocialUrl } from "@/lib/utils/url"
import { getProfileDisplayName, LAB_ROLE_LABELS } from "@/lib/constants/people"
import Image from "next/image"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "People | Plant Pathology Lab",
  description:
    "Meet our dedicated team of researchers working to advance plant pathology.",
}

const ROLE_LABELS = LAB_ROLE_LABELS

export default async function PeoplePage() {
  const allProfiles = await getPeople()
  const allPeople = allProfiles.filter((p) => (p.entity_type ?? "person") === "person")

  // Group by role
  const pi = allPeople.filter(p => p.lab_role === 'pi')
  const postdocs = allPeople.filter(p => p.lab_role === 'postdoc')
  const phd = allPeople.filter(p => p.lab_role === 'phd_student')
  const msc = allPeople.filter(p => p.lab_role === 'msc_student')
  const staff = allPeople.filter(p => p.lab_role && ['tech', 'research_assistant', 'lab_manager', 'undergraduate', 'visiting_scientist'].includes(p.lab_role))
  const alumni = allPeople.filter(p => p.is_alumni || p.lab_role === 'alumni')

  return (
    <>
      <PageHeader
        title="People"
        description="Meet our dedicated team of researchers working to advance plant pathology."
      />
      
      {/* Principal Investigator */}
      {pi.length > 0 && (
        <ContentSection>
          <h2 className="font-serif text-2xl font-bold mb-6">Principal Investigator</h2>
          {pi.map((person) => (
            <Card key={person.id} className="overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <div
                  className="relative md:w-48 h-48 md:h-auto bg-muted flex-shrink-0 overflow-hidden"
                  style={
                    person.image_url &&
                    (person as { image_display_width?: number | null }).image_display_width != null &&
                    (person as { image_display_height?: number | null }).image_display_height != null
                      ? {
                          width: (person as { image_display_width: number }).image_display_width,
                          height: (person as { image_display_height: number }).image_display_height,
                        }
                      : undefined
                  }
                >
                  {person.image_url ? (
                    <Image
                      src={person.image_url}
                      alt={getProfileDisplayName({
                        entity_type: "person",
                        display_name: person.display_name,
                        first_name: person.first_name,
                        last_name: person.last_name,
                      })}
                      fill
                      className="object-cover"
                      sizes="192px"
                      quality={100}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl text-muted-foreground">
                      {person.first_name?.[0] ?? ""}{person.last_name?.[0] ?? ""}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl">
                      <Link href={`/people/${person.slug}`} className="hover:text-primary transition-colors">
                        {getProfileDisplayName({
                          entity_type: "person",
                          display_name: person.display_name,
                          first_name: person.first_name,
                          last_name: person.last_name,
                        })}
                      </Link>
                    </CardTitle>
                    <CardDescription>
                      {person.professional_title || (person.lab_role ? ROLE_LABELS[person.lab_role] : null) || person.lab_role}
                    </CardDescription>
                    {person.professional_title && person.lab_role && (
                      <p className="text-sm text-muted-foreground mt-0.5">{ROLE_LABELS[person.lab_role] || person.lab_role}</p>
                    )}
                  </CardHeader>
                  {(person.bio || person.email || (person as { phone?: string | null }).phone || person.orcid || (person as { linkedin_url?: string | null }).linkedin_url || (person as { researchgate_url?: string | null }).researchgate_url || (person as { googlescholar_url?: string | null }).googlescholar_url) && (
                    <CardContent className="pt-0">
                      {person.bio && (
                        <div className="text-sm text-muted-foreground mb-2">
                          <MarkdownContent>{person.bio}</MarkdownContent>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        {person.email && (
                          <a href={`mailto:${person.email}`} className="text-primary hover:underline">
                            {person.email}
                          </a>
                        )}
                        {(person as { phone?: string | null }).phone && (
                          <a href={`tel:${(person as { phone?: string | null }).phone}`} className="text-primary hover:underline">
                            {(person as { phone?: string | null }).phone}
                          </a>
                        )}
                        {person.orcid && (
                          <a href={`https://orcid.org/${person.orcid}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                            ORCID <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {(() => {
                          const linkedin = getSafeSocialUrl((person as { linkedin_url?: string | null }).linkedin_url)
                          const researchgate = getSafeSocialUrl((person as { researchgate_url?: string | null }).researchgate_url)
                          const googlescholar = getSafeSocialUrl((person as { googlescholar_url?: string | null }).googlescholar_url)
                          return (
                            <>
                              {linkedin && (
                                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                  LinkedIn <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              {researchgate && (
                                <a href={researchgate} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                  ResearchGate <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              {googlescholar && (
                                <a href={googlescholar} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                  Google Scholar <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </>
                          )
                        })()}
                      </div>
                    </CardContent>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </ContentSection>
      )}

      {/* Postdocs */}
      {postdocs.length > 0 && (
        <ContentSection>
          <h2 className="font-serif text-2xl font-bold mb-6">Postdoctoral Researchers</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {postdocs.map((person) => (
              <Card key={person.id} className="overflow-hidden">
                <div className="flex gap-4">
                  <div className="relative w-20 h-20 bg-muted flex-shrink-0 overflow-hidden">
                    {person.image_url ? (
                      <Image
                        src={person.image_url}
                        alt={getProfileDisplayName({
                        entity_type: "person",
                        display_name: person.display_name,
                        first_name: person.first_name,
                        last_name: person.last_name,
                      })}
                        fill
                        className="object-cover"
                        sizes="80px"
                        quality={100}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl text-muted-foreground">
                        {person.first_name?.[0] ?? ""}{person.last_name?.[0] ?? ""}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 py-3 pr-4">
                    <h3 className="font-medium text-base mb-1">
                      <Link href={`/people/${person.slug}`} className="hover:text-primary transition-colors">
                        {getProfileDisplayName({
                          entity_type: "person",
                          display_name: person.display_name,
                          first_name: person.first_name,
                          last_name: person.last_name,
                        })}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {person.professional_title || (person.lab_role ? ROLE_LABELS[person.lab_role] : null) || person.lab_role}
                    </p>
                    {person.bio && (
                      <div className="text-xs text-muted-foreground line-clamp-2">
                        <MarkdownContent>{person.bio}</MarkdownContent>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </ContentSection>
      )}

      {/* Students */}
      {(phd.length > 0 || msc.length > 0) && (
        <ContentSection>
          <h2 className="font-serif text-2xl font-bold mb-6">Students</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...phd, ...msc].map((person) => (
              <Card key={person.id} className="overflow-hidden">
                <div className="flex gap-4">
                  <div className="relative w-48 h-48 bg-muted flex-shrink-0 overflow-hidden rounded-sm">
                    {person.image_url ? (
                      <Image
                        src={person.image_url}
                        alt={getProfileDisplayName({
                        entity_type: "person",
                        display_name: person.display_name,
                        first_name: person.first_name,
                        last_name: person.last_name,
                      })}
                        fill
                        className="object-cover"
                        sizes="192px"
                        quality={100}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-muted-foreground">
                        {person.first_name?.[0] ?? ""}{person.last_name?.[0] ?? ""}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 py-2 pr-3 min-h-[12rem] flex flex-col justify-center">
                    <h3 className="font-medium text-sm mb-0.5">
                      <Link href={`/people/${person.slug}`} className="hover:text-primary transition-colors">
                        {getProfileDisplayName({
                          entity_type: "person",
                          display_name: person.display_name,
                          first_name: person.first_name,
                          last_name: person.last_name,
                        })}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground mb-1">
                      {person.professional_title || (person.lab_role ? ROLE_LABELS[person.lab_role] : null) || person.lab_role}
                    </p>
                    {person.bio && (
                      <div className="text-xs text-muted-foreground line-clamp-2">
                        <MarkdownContent>{person.bio}</MarkdownContent>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </ContentSection>
      )}

      {/* Laboratory Staff */}
      {staff.length > 0 && (
        <ContentSection>
          <h2 className="font-serif text-2xl font-bold mb-6">Laboratory Staff</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {staff.map((person) => (
              <Card key={person.id} className="overflow-hidden">
                <div className="flex gap-4">
                  <div className="relative w-48 h-48 bg-muted flex-shrink-0 overflow-hidden rounded-sm">
                    {person.image_url ? (
                      <Image
                        src={person.image_url}
                        alt={getProfileDisplayName({
                        entity_type: "person",
                        display_name: person.display_name,
                        first_name: person.first_name,
                        last_name: person.last_name,
                      })}
                        fill
                        className="object-cover"
                        sizes="192px"
                        quality={100}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-muted-foreground">
                        {person.first_name?.[0] ?? ""}{person.last_name?.[0] ?? ""}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 py-2 pr-3 min-h-[12rem] flex flex-col justify-center">
                    <h3 className="font-medium text-sm mb-0.5">
                      <Link href={`/people/${person.slug}`} className="hover:text-primary transition-colors">
                        {getProfileDisplayName({
                          entity_type: "person",
                          display_name: person.display_name,
                          first_name: person.first_name,
                          last_name: person.last_name,
                        })}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground mb-1">
                      {person.professional_title || (person.lab_role ? ROLE_LABELS[person.lab_role] : null) || person.lab_role}
                    </p>
                    {person.bio && (
                      <div className="text-xs text-muted-foreground line-clamp-2">
                        <MarkdownContent>{person.bio}</MarkdownContent>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </ContentSection>
      )}

      {/* Alumni */}
      {alumni.length > 0 && (
        <ContentSection className="bg-muted/30">
          <h2 className="font-serif text-2xl font-bold mb-6">Alumni</h2>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-3">
            {alumni.map((person) => (
              <Card key={person.id} className="overflow-hidden">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    {person.image_url ? (
                      <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                        <Image
                          src={person.image_url}
                          alt={getProfileDisplayName({
                        entity_type: "person",
                        display_name: person.display_name,
                        first_name: person.first_name,
                        last_name: person.last_name,
                      })}
                          fill
                          className="object-cover"
                          sizes="32px"
                          quality={100}
                        />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground flex-shrink-0">
                        {person.first_name?.[0] ?? ""}{person.last_name?.[0] ?? ""}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium">
                        <Link href={`/people/${person.slug}`} className="hover:text-primary transition-colors">
                          {getProfileDisplayName({
                            entity_type: "person",
                            display_name: person.display_name,
                            first_name: person.first_name,
                            last_name: person.last_name,
                          })}
                        </Link>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {person.joined_year}{person.left_year && `-${person.left_year}`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ContentSection>
      )}

      {/* Empty state */}
      {allPeople.length === 0 && (
        <ContentSection>
          <p className="text-muted-foreground text-center py-8">
            No team members added yet.
          </p>
        </ContentSection>
      )}
    </>
  )
}
