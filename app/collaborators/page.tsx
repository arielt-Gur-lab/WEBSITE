import { Suspense } from "react"
import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import CollaboratorsDiscoveryClient from "@/components/collaborators/CollaboratorsDiscoveryClient"
import { getProfilesForDiscovery } from "@/lib/db/queries"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Collaborators | Plant Pathology Lab",
  description: "Discover external collaborators, universities, institutions, and organizations connected to the lab.",
}

type ProfileFilter = "all" | "people" | "universities" | "institutions"

interface PageProps {
  searchParams?: Promise<{ type?: string | string[] }> | { type?: string | string[] }
}

function normalizeType(value: string | string[] | undefined): ProfileFilter {
  const nextValue = Array.isArray(value) ? value[0] : value
  if (nextValue === "people" || nextValue === "universities" || nextValue === "institutions") {
    return nextValue
  }
  return "all"
}

export default async function CollaboratorsPage({ searchParams }: PageProps) {
  const params = await Promise.resolve(searchParams)
  const profiles = await getProfilesForDiscovery()
  const initialType = normalizeType(params?.type)

  return (
    <>
      <PageHeader
        title="Collaborators"
        description="Discover external collaborators, universities, institutions, and organizations connected to our research."
      />
      <ContentSection innerClassName="max-w-5xl">
        <Suspense fallback={<div className="min-h-[300px] animate-pulse rounded-lg bg-muted/30" />}>
          <CollaboratorsDiscoveryClient profiles={profiles} initialType={initialType} />
        </Suspense>
      </ContentSection>
    </>
  )
}
