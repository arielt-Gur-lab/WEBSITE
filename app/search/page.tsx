import { Suspense } from "react"
import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import SearchPageClient from "@/components/search/SearchPageClient"
import { getProjects } from "@/lib/db/queries"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Search | Plant Pathology Lab",
  description: "Search projects, publications, people, organizations, news, and capabilities.",
}

interface PageProps {
  searchParams?: Promise<{ q?: string | string[] }> | { q?: string | string[] }
}

export default async function SearchPage({ searchParams }: PageProps) {
  const params = await Promise.resolve(searchParams)
  const rawQuery = params?.q
  const query = Array.isArray(rawQuery) ? rawQuery[0] ?? "" : rawQuery ?? ""
  const projects = await getProjects()

  return (
    <>
      <PageHeader
        title="Search"
        description="Find research projects and prepare for broader discovery across the lab website."
      />
      <ContentSection innerClassName="max-w-5xl">
        <Suspense fallback={<div className="min-h-[300px] animate-pulse rounded-lg bg-muted/30" />}>
          <SearchPageClient projects={projects} initialQuery={query} />
        </Suspense>
      </ContentSection>
    </>
  )
}
