"use client"

import Link from "next/link"

interface RecentPublicationCardProps {
  id?: string
  title: string
  authors: string[]
  abstract: string | null
  isExpanded?: boolean
  onToggle?: () => void
}

export default function RecentPublicationCard({
  id,
  title,
  authors,
  abstract,
  isExpanded = false,
  onToggle,
}: RecentPublicationCardProps) {
  const hasAbstract = abstract && abstract.trim().length > 0

  const handleClick = () => {
    if (hasAbstract && onToggle) {
      onToggle()
    } else if (id) {
      window.location.href = "/publications"
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          handleClick()
        }
      }}
      className="flex-1 min-w-0 max-w-5xl min-h-[6.5rem] rounded-lg border border-border bg-card p-5 transition-all duration-300 hover:shadow-md hover:border-primary/50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary scroll-mt-24"
      aria-expanded={isExpanded}
    >
      <h3 className="text-base font-semibold text-foreground mb-1 line-clamp-2">
        {title}
      </h3>
      <p className="text-xs text-muted-foreground">{authors.join(", ")}</p>
      {hasAbstract && (
        <div
          className="grid transition-[grid-template-rows] duration-300 ease-out"
          style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
        >
          <div className="overflow-hidden">
            <p
              className="text-sm text-muted-foreground mt-3 pt-3 border-t border-border min-h-0 max-h-60 overflow-y-auto"
              style={{ overscrollBehavior: "contain" }}
            >
              {abstract}
            </p>
            <Link
              href="/publications"
              className="inline-block mt-2 text-sm text-primary hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              View all publications →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
