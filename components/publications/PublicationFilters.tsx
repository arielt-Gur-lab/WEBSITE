"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Search, X } from "lucide-react"

interface PublicationFiltersProps {
  searchTerm: string
  selectedYear: string
  selectedAuthor: string
  selectedProjectId: string
  selectedThemeId: string
  years: number[]
  authors: string[]
  projects: { id: string; title: string }[]
  themes: { id: string; name: string }[]
  onSearchChange: (value: string) => void
  onYearChange: (value: string) => void
  onAuthorChange: (value: string) => void
  onProjectChange: (value: string) => void
  onThemeChange: (value: string) => void
  onClearFilters: () => void
}

export default function PublicationFilters({
  searchTerm,
  selectedYear,
  selectedAuthor,
  selectedProjectId,
  selectedThemeId,
  years,
  authors,
  projects,
  themes,
  onSearchChange,
  onYearChange,
  onAuthorChange,
  onProjectChange,
  onThemeChange,
  onClearFilters,
}: PublicationFiltersProps) {
  const hasActiveFilters =
    searchTerm || selectedYear || selectedAuthor || selectedProjectId || selectedThemeId

  return (
    <div className="bg-muted/30 p-6 rounded-lg mb-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <div className="md:col-span-2 lg:col-span-2">
          <Label htmlFor="search" className="mb-2 block">
            Search Publications
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              type="text"
              placeholder="Search by title, authors, or journal..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="year" className="mb-2 block">
            Filter by Year
          </Label>
          <select
            id="year"
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="author" className="mb-2 block">
            Filter by Author
          </Label>
          <select
            id="author"
            value={selectedAuthor}
            onChange={(e) => onAuthorChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="">All Authors</option>
            {authors.map((author) => (
              <option key={author} value={author}>
                {author}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="project" className="mb-2 block">
            Related Project
          </Label>
          <select
            id="project"
            value={selectedProjectId}
            onChange={(e) => onProjectChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="">All Projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="theme" className="mb-2 block">
            Research Theme
          </Label>
          <select
            id="theme"
            value={selectedThemeId}
            onChange={(e) => onThemeChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="">All Themes</option>
            {themes.map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-muted-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}
