import { notFound, redirect } from "next/navigation"
import type { Metadata } from "next"
import { getPersonBySlug, getProfileAffiliation, getProjectsForPerson } from "@/lib/db/queries"
import ProfilePageView from "@/components/people/ProfilePageView"
import {
  getProfileDisplayName,
  getProfilePath,
  getProfileSubtitle,
  isLabStaffMember,
} from "@/lib/constants/people"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const person = await getPersonBySlug(slug)
  if (!person || (person.entity_type ?? "person") !== "person") return { title: "People" }

  const name = getProfileDisplayName({
    entity_type: "person",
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
  const profile = await getPersonBySlug(slug)
  if (!profile) notFound()

  if ((profile.entity_type ?? "person") === "organization") {
    redirect(getProfilePath(profile))
  }

  const [relatedProjects, affiliation] = await Promise.all([
    getProjectsForPerson(profile.id),
    getProfileAffiliation(profile.affiliation_id),
  ])

  const isLabMember = isLabStaffMember(profile)

  return (
    <ProfilePageView
      profile={profile}
      relatedProjects={relatedProjects}
      affiliation={affiliation}
      backHref={isLabMember ? "/people" : "/collaborators"}
      backLabel={isLabMember ? "Back to People" : "Back to Collaborators"}
    />
  )
}
