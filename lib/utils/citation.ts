/**
 * Generates APA-style citation string
 */
export function generateAPACitation(publication: {
  authors: string[]
  year: number
  title: string
  journal: string
  volume?: string | null
  pages?: string | null
  doi?: string | null
}): string {
  const { authors, year, title, journal, volume, pages, doi } = publication
  
  // Format authors (Last, F. M.)
  const authorsString = authors.join(', ')
  
  // Build citation
  let citation = `${authorsString} (${year}). ${title}. ${journal}`
  
  if (volume) {
    citation += `, ${volume}`
  }
  
  if (pages) {
    citation += `, ${pages}`
  }
  
  citation += '.'
  
  if (doi) {
    citation += ` https://doi.org/${doi}`
  }
  
  return citation
}

/**
 * Generates a simple citation for display
 */
export function generateSimpleCitation(publication: {
  authors: string[]
  year: number
  journal: string
  volume?: string | null
}): string {
  const firstAuthor = publication.authors[0]?.split(',')[0] || 'Unknown'
  const etAl = publication.authors.length > 1 ? ' et al.' : ''
  
  return `${firstAuthor}${etAl} (${publication.year}). ${publication.journal}${
    publication.volume ? `, ${publication.volume}` : ''
  }`
}

/** Strip legacy HTML markup from stored citation strings for plain-text display. */
export function formatCitationForDisplay(citation: string): string {
  return citation.replace(/<[^>]+>/g, '')
}
