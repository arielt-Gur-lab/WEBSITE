import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getPersonBySlug, getProjectsForPerson } from "@/lib/db/queries"
import ProfilePageView from "@/components/people/ProfilePageView"
import {
  getProfileDisplayName,
  getProfileSubtitle,
} from "@/lib/constants/people"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const profile = await getPersonBySlug(slug)
  if (
    !profile ||
    profile.entity_type !== "organization" ||
    (profile.organization_kind ?? "institution") !== "institution"
  ) {
    return { title: "Organization" }
  }

  const name = getProfileDisplayName(profile)
  const description =
    profile.bio?.replace(/\s+/g, " ").slice(0, 160) ||
    getProfileSubtitle(profile) ||
    undefined

  return {
    title: `${name} | Organizations`,
    description,
  }
}

export default async function OrganizationProfilePage({ params }: PageProps) {
  const { slug } = await params
  const profile = await getPersonBySlug(slug)
  if (
    !profile ||
    profile.entity_type !== "organization" ||
    (profile.organization_kind ?? "institution") !== "institution"
  ) {
    notFound()
  }

  const relatedProjects = await getProjectsForPerson(profile.id)

  return (
    <ProfilePageView
      profile={profile}
      relatedProjects={relatedProjects}
      backHref="/collaborators"
      backLabel="Back to Collaborators"
    />
  )
}
