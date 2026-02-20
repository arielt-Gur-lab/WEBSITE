import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink } from "lucide-react"
import ShareButtons from "@/components/shared/ShareButtons"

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
  const { doi, title, authors, journal, year, volume, pages, abstract, pdf_url, external_url } = publication
  
  const shortAbstract = abstract && abstract.length > 250 
    ? abstract.slice(0, 250) + '...' 
    : abstract

  const shareUrl = doi ? `https://doi.org/${doi}` : `${BASE_URL}/publications`

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-lg font-medium leading-snug">
          {title}
        </CardTitle>
        <p className="text-sm text-muted-foreground font-normal">
          {authors.join(', ')} ({year}). <em>{journal}</em>
          {volume && `, ${volume}`}
          {pages && `, ${pages}`}.
        </p>
      </CardHeader>
      <CardContent>
        {shortAbstract && (
          <p className="text-sm text-muted-foreground mb-4">
            {shortAbstract}
          </p>
        )}
        <div className="flex flex-wrap gap-3 text-sm">
          {doi && (
            <a
              href={`https://doi.org/${doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline flex items-center gap-1"
            >
              DOI: {doi} <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {pdf_url && (
            <a
              href={pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline flex items-center gap-1"
            >
              PDF <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {external_url && (
            <a
              href={external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline flex items-center gap-1"
            >
              Publisher <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <ShareButtons title={title} url={shareUrl} />
        </div>
      </CardContent>
    </Card>
  )
}
