"use client"

import { useState } from "react"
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
}

interface PublicationsListProps {
  publications: Publication[]
}

export default function PublicationsList({ publications }: PublicationsListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedYear, setSelectedYear] = useState("")

  // Extract unique years and sort descending
  const years = Array.from(new Set(publications.map((p) => p.year)))
    .sort((a, b) => b - a)

  // Filter publications
  const filteredPublications = publications.filter((pub) => {
    // Year filter
    if (selectedYear && pub.year.toString() !== selectedYear) {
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
    setSearchTerm("")
    setSelectedYear("")
  }

  return (
    <>
      <PublicationFilters
        searchTerm={searchTerm}
        selectedYear={selectedYear}
        years={years}
        onSearchChange={setSearchTerm}
        onYearChange={setSelectedYear}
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
