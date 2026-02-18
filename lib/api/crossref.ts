import { validateDOI } from '@/lib/utils/doi'
import { sanitizeAbstract } from '@/lib/utils/sanitize'

export interface CrossrefMetadata {
  title: string
  authors: string[]
  journal: string
  year: number
  volume?: string
  pages?: string
  abstract?: string
  doi: string
}

/**
 * Fetches publication metadata from Crossref API
 * @param doi - The DOI to fetch
 * @returns Publication metadata or null if not found
 */
export async function fetchFromCrossref(doi: string): Promise<CrossrefMetadata | null> {
  const normalizedDOI = validateDOI(doi)
  
  if (!normalizedDOI) {
    throw new Error('Invalid DOI format')
  }
  
  const url = `https://api.crossref.org/works/${encodeURIComponent(normalizedDOI)}`
  
  const headers: Record<string, string> = {
    'User-Agent': 'PlantPathologyLab/1.0 (mailto:' + (process.env.CROSSREF_EMAIL || 'liorgur@gri.org.il') + ')',
  }
  
  try {
    const response = await fetch(url, {
      headers,
      next: { revalidate: 2592000 }, // Cache for 30 days
    })
    
    if (!response.ok) {
      if (response.status === 404) {
        return null
      }
      throw new Error(`Crossref API error: ${response.status}`)
    }
    
    const data = await response.json()
    const work = data.message
    
    // Extract authors
    const authors = work.author?.map((author: any) => {
      const family = author.family || ''
      const given = author.given || ''
      return given ? `${family}, ${given.charAt(0)}.` : family
    }) || []
    
    // Extract title (remove HTML tags if present)
    const title = Array.isArray(work.title) ? work.title[0] : work.title
    const cleanTitle = title?.replace(/<[^>]*>/g, '') || 'Untitled'
    
    // Extract journal
    const journal = work['container-title']?.[0] || work['container-title'] || 'Unknown Journal'
    
    // Extract year
    const year = work.published?.['date-parts']?.[0]?.[0] || 
                 work.created?.['date-parts']?.[0]?.[0] || 
                 new Date().getFullYear()
    
    // Extract volume and pages
    const volume = work.volume || undefined
    const pages = work.page || undefined
    
    // Extract and sanitize abstract (may be in JATS XML format)
    const rawAbstract = work.abstract
    const abstract = rawAbstract ? sanitizeAbstract(rawAbstract) : undefined
    
    return {
      title: cleanTitle,
      authors,
      journal,
      year,
      volume,
      pages,
      abstract,
      doi: normalizedDOI,
    }
  } catch (error) {
    console.error('Error fetching from Crossref:', error)
    throw error
  }
}

/**
 * Fetches DOI metadata with caching via Supabase
 */
export async function fetchDOIWithCache(
  doi: string,
  supabase: any
): Promise<CrossrefMetadata | null> {
  const normalizedDOI = validateDOI(doi)
  
  if (!normalizedDOI) {
    throw new Error('Invalid DOI format')
  }
  
  // Check cache first
  const { data: cached } = await supabase
    .from('doi_cache')
    .select('metadata, fetched_at')
    .eq('doi', normalizedDOI)
    .single()
  
  // Use cache if less than 30 days old
  if (cached) {
    const cacheAge = Date.now() - new Date(cached.fetched_at).getTime()
    const thirtyDays = 30 * 24 * 60 * 60 * 1000
    
    if (cacheAge < thirtyDays) {
      return cached.metadata as CrossrefMetadata
    }
  }
  
  // Fetch from Crossref
  const metadata = await fetchFromCrossref(normalizedDOI)
  
  if (metadata) {
    // Update cache
    await supabase
      .from('doi_cache')
      .upsert({
        doi: normalizedDOI,
        metadata,
        fetched_at: new Date().toISOString(),
      })
  }
  
  return metadata
}
