import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { fetchDOIWithCache } from '@/lib/api/crossref'

// Mark as dynamic to use request params
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const doi = searchParams.get('doi')
    
    if (!doi) {
      return NextResponse.json(
        { error: 'DOI parameter is required' },
        { status: 400 }
      )
    }
    
    const supabase = await createClient()
    
    // Fetch metadata from Crossref (with caching)
    const metadata = await fetchDOIWithCache(doi, supabase)
    
    if (!metadata) {
      return NextResponse.json(
        { error: 'Publication not found for this DOI' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(metadata)
  } catch (error: any) {
    console.error('DOI API error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch DOI metadata' },
      { status: 500 }
    )
  }
}
