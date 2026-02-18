"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Search, X } from "lucide-react"

interface PublicationFiltersProps {
  searchTerm: string
  selectedYear: string
  years: number[]
  onSearchChange: (value: string) => void
  onYearChange: (value: string) => void
  onClearFilters: () => void
}

export default function PublicationFilters({
  searchTerm,
  selectedYear,
  years,
  onSearchChange,
  onYearChange,
  onClearFilters,
}: PublicationFiltersProps) {
  const hasActiveFilters = searchTerm || selectedYear

  return (
    <div className="bg-muted/30 p-6 rounded-lg mb-8">
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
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
