"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronDown, ExternalLink } from "lucide-react"
import ShareButtons from "@/components/shared/ShareButtons"
import { formatCitationForDisplay } from "@/lib/utils/citation"
import { cn } from "@/lib/utils"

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

interface PublicationCardProps {
  publication: Publication
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

export default function PublicationCard({ publication }: PublicationCardProps) {
  const [expanded, setExpanded] = useState(false)
  const {
    doi,
    title,
    authors,
    journal,
    year,
    volume,
    pages,
    abstract,
    citation_string,
    pdf_url,
    external_url,
  } = publication

  const shareUrl = doi ? `https://doi.org/${doi}` : `${BASE_URL}/publications`

  const toggleExpanded = () => setExpanded((open) => !open)

  const stopPropagation = (event: React.MouseEvent | React.KeyboardEvent) => {
    event.stopPropagation()
  }

  return (
    <Card
      className={cn(
        "cursor-pointer transition-shadow hover:shadow-md",
        expanded && "ring-2 ring-primary/20 shadow-md"
      )}
      onClick={toggleExpanded}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          toggleExpanded()
        }
      }}
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      aria-label={expanded ? `Collapse ${title}` : `Expand ${title}`}
    >
      <CardHeader className="space-y-1">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-lg font-medium leading-snug">{title}</CardTitle>
          <ChevronDown
            className={cn(
              "mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform",
              expanded && "rotate-180"
            )}
            aria-hidden
          />
        </div>
        <p className="text-sm text-muted-foreground font-normal">
          {authors.join(", ")} ({year}). <em>{journal}</em>
          {volume && `, ${volume}`}
          {pages && `, ${pages}`}.
        </p>
        {!expanded && (
          <p className="text-xs text-muted-foreground pt-1">
            Click to view abstract and links
          </p>
        )}
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4" onClick={stopPropagation}>
          {abstract && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2">Abstract</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{abstract}</p>
            </div>
          )}

          {citation_string && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2">Citation</h3>
              <p className="text-sm text-muted-foreground">
                {formatCitationForDisplay(citation_string)}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-sm pt-1 border-t">
            {doi && (
              <a
                href={`https://doi.org/${doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
                onClick={stopPropagation}
              >
                DOI: {doi} <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {pdf_url && (
              <a
                href={pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
                onClick={stopPropagation}
              >
                PDF <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {external_url && (
              <a
                href={external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
                onClick={stopPropagation}
              >
                Publisher <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <div onClick={stopPropagation} onKeyDown={stopPropagation}>
              <ShareButtons title={title} url={shareUrl} />
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
