"use client"

import { useCallback, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import PublicationCard from "./PublicationCard"
import PublicationFilters from "./PublicationFilters"

interface Publication {
  id: string
  doi: string | null
  title: string
  authors: string[]
  journal: string
  year: number
  volume: string | null
  pages: string | null
  abstract: string | null
  citation_string: string
  pdf_url: string | null
  external_url: string | null
  projectIds?: string[]
  themeIds?: string[]
}

interface PublicationsListProps {
  publications: Publication[]
  projects: { id: string; title: string }[]
  themes: { id: string; name: string }[]
}

export default function PublicationsList({
  publications,
  projects,
  themes,
}: PublicationsListProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTermState] = useState(searchParams.get("q") ?? "")
  const [selectedYear, setSelectedYearState] = useState(searchParams.get("year") ?? "")
  const [selectedProjectId, setSelectedProjectIdState] = useState(searchParams.get("project") ?? "")
  const [selectedThemeId, setSelectedThemeIdState] = useState(searchParams.get("theme") ?? "")

  const years = Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a)

  const syncToUrl = useCallback(
    (updates: {
      q?: string
      year?: string
      project?: string
      theme?: string
    }) => {
      const params = new URLSearchParams(searchParams.toString())
      params.delete("author")

      const nextValues = {
        q: updates.q ?? searchTerm,
        year: updates.year ?? selectedYear,
        project: updates.project ?? selectedProjectId,
        theme: updates.theme ?? selectedThemeId,
      }

      Object.entries(nextValues).forEach(([key, value]) => {
        if (value) params.set(key, value)
        else params.delete(key)
      })

      const qs = params.toString()
      router.replace(qs ? `/publications?${qs}` : "/publications", { scroll: false })
    },
    [router, searchParams, searchTerm, selectedProjectId, selectedThemeId, selectedYear]
  )

  const setSearchTerm = useCallback(
    (value: string) => {
      setSearchTermState(value)
      syncToUrl({ q: value })
    },
    [syncToUrl]
  )

  const setSelectedYear = useCallback(
    (value: string) => {
      setSelectedYearState(value)
      syncToUrl({ year: value })
    },
    [syncToUrl]
  )

  const setSelectedProjectId = useCallback(
    (value: string) => {
      setSelectedProjectIdState(value)
      syncToUrl({ project: value })
    },
    [syncToUrl]
  )

  const setSelectedThemeId = useCallback(
    (value: string) => {
      setSelectedThemeIdState(value)
      syncToUrl({ theme: value })
    },
    [syncToUrl]
  )

  const filteredPublications = publications.filter((pub) => {
    if (selectedYear && pub.year.toString() !== selectedYear) {
      return false
    }

    if (selectedProjectId && !pub.projectIds?.includes(selectedProjectId)) {
      return false
    }

    if (selectedThemeId && !pub.themeIds?.includes(selectedThemeId)) {
      return false
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      const matchTitle = pub.title.toLowerCase().includes(search)
      const matchAuthors = pub.authors.some((author) =>
        author.toLowerCase().includes(search)
      )
      const matchJournal = pub.journal.toLowerCase().includes(search)
      const matchAbstract = pub.abstract?.toLowerCase().includes(search)

      if (!matchTitle && !matchAuthors && !matchJournal && !matchAbstract) {
        return false
      }
    }

    return true
  })

  const handleClearFilters = () => {
    setSearchTermState("")
    setSelectedYearState("")
    setSelectedProjectIdState("")
    setSelectedThemeIdState("")
    router.replace("/publications", { scroll: false })
  }

  return (
    <>
      <PublicationFilters
        searchTerm={searchTerm}
        selectedYear={selectedYear}
        selectedProjectId={selectedProjectId}
        selectedThemeId={selectedThemeId}
        years={years}
        projects={projects}
        themes={themes}
        onSearchChange={setSearchTerm}
        onYearChange={setSelectedYear}
        onProjectChange={setSelectedProjectId}
        onThemeChange={setSelectedThemeId}
        onClearFilters={handleClearFilters}
      />

      <div className="space-y-6">
        {filteredPublications.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No publications found matching your filters.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Showing {filteredPublications.length} of {publications.length}{" "}
              publications
            </p>
            {filteredPublications.map((publication) => (
              <PublicationCard key={publication.id} publication={publication} />
            ))}
          </>
        )}
      </div>
    </>
  )
}
