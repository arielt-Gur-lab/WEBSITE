"use client"

import { useCallback, useMemo, useState } from "react"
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
  const [selectedAuthor, setSelectedAuthorState] = useState(searchParams.get("author") ?? "")
  const [selectedProjectId, setSelectedProjectIdState] = useState(searchParams.get("project") ?? "")
  const [selectedThemeId, setSelectedThemeIdState] = useState(searchParams.get("theme") ?? "")

  // Extract unique years and sort descending
  const years = Array.from(new Set(publications.map((p) => p.year)))
    .sort((a, b) => b - a)

  const authors = useMemo(
    () =>
      Array.from(new Set(publications.flatMap((publication) => publication.authors)))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [publications]
  )

  const syncToUrl = useCallback(
    (updates: {
      q?: string
      year?: string
      author?: string
      project?: string
      theme?: string
    }) => {
      const params = new URLSearchParams(searchParams.toString())
      const nextValues = {
        q: updates.q ?? searchTerm,
        year: updates.year ?? selectedYear,
        author: updates.author ?? selectedAuthor,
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
    [
      router,
      searchParams,
      searchTerm,
      selectedAuthor,
      selectedProjectId,
      selectedThemeId,
      selectedYear,
    ]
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

  const setSelectedAuthor = useCallback(
    (value: string) => {
      setSelectedAuthorState(value)
      syncToUrl({ author: value })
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

  // Filter publications
  const filteredPublications = publications.filter((pub) => {
    // Year filter
    if (selectedYear && pub.year.toString() !== selectedYear) {
      return false
    }

    if (selectedAuthor && !pub.authors.includes(selectedAuthor)) {
      return false
    }

    if (selectedProjectId && !pub.projectIds?.includes(selectedProjectId)) {
      return false
    }

    if (selectedThemeId && !pub.themeIds?.includes(selectedThemeId)) {
      return false
    }

    // Search filter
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
    setSelectedAuthorState("")
    setSelectedProjectIdState("")
    setSelectedThemeIdState("")
    router.replace("/publications", { scroll: false })
  }

  return (
    <>
      <PublicationFilters
        searchTerm={searchTerm}
        selectedYear={selectedYear}
        selectedAuthor={selectedAuthor}
        selectedProjectId={selectedProjectId}
        selectedThemeId={selectedThemeId}
        years={years}
        authors={authors}
        projects={projects}
        themes={themes}
        onSearchChange={setSearchTerm}
        onYearChange={setSelectedYear}
        onAuthorChange={setSelectedAuthor}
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
