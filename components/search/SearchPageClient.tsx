"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ProjectWithThemes } from "@/lib/db/queries"
import ProjectSearchResult from "./ProjectSearchResult"
import SearchResultSection from "./SearchResultSection"

interface SearchPageClientProps {
  projects: ProjectWithThemes[]
  initialQuery: string
}

function matchesProject(project: ProjectWithThemes, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return false

  return (
    project.title.toLowerCase().includes(q) ||
    project.description?.toLowerCase().includes(q) ||
    project.intro_text?.toLowerCase().includes(q)
  )
}

export default function SearchPageClient({ projects, initialQuery }: SearchPageClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(initialQuery)
  const normalizedQuery = query.trim()

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "")
  }, [searchParams])

  const projectResults = useMemo(
    () => projects.filter((project) => matchesProject(project, normalizedQuery)),
    [projects, normalizedQuery]
  )

  const hasQuery = normalizedQuery.length > 0
  const totalResults = projectResults.length

  const syncQuery = (value: string) => {
    const nextQuery = value.trim()
    const params = new URLSearchParams(searchParams.toString())
    if (nextQuery) params.set("q", nextQuery)
    else params.delete("q")
    const qs = params.toString()
    router.replace(qs ? `/search?${qs}` : "/search", { scroll: false })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    syncQuery(query)
  }

  const clearSearch = () => {
    setQuery("")
    syncQuery("")
  }

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} className="rounded-lg border bg-muted/30 p-4 sm:p-6">
        <label htmlFor="global-search" className="mb-2 block text-sm font-medium">
          Search the lab website
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden />
            <Input
              id="global-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects, publications, people, organizations, news, and capabilities..."
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit">Search</Button>
            {hasQuery && (
              <Button type="button" variant="outline" onClick={clearSearch}>
                <X className="mr-2 h-4 w-4" aria-hidden />
                Clear
              </Button>
            )}
          </div>
        </div>
        {!hasQuery ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Enter a term to search across site content. Project results are live in this patch; other sections are ready for future expansion.
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Showing {totalResults} {totalResults === 1 ? "result" : "results"} for "{normalizedQuery}".
          </p>
        )}
      </form>

      <div className="grid gap-8">
        <SearchResultSection
          title="Projects"
          count={hasQuery ? projectResults.length : 0}
          emptyMessage={
            hasQuery
              ? "No projects match this search yet. Try a project title, crop, pathogen, method, or theme keyword."
              : "Enter a search term to find matching projects."
          }
        >
          {projectResults.map((project) => (
            <ProjectSearchResult key={project.id} project={project} />
          ))}
        </SearchResultSection>

        {["Publications", "People", "Organizations", "News", "Capabilities"].map((section) => (
          <SearchResultSection
            key={section}
            title={section}
            count={0}
            emptyMessage={
              hasQuery
                ? `${section} search results will be expanded in a future search iteration.`
                : `Enter a search term to search ${section.toLowerCase()}.`
            }
          />
        ))}
      </div>
    </div>
  )
}
