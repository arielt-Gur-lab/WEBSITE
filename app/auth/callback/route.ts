import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/** Validates that `path` is a safe relative path (no open redirect). */
function isSafeRedirectPath(path: string): boolean {
  if (!path || path[0] !== '/') return false
  if (path.startsWith('//') || path.startsWith('/\\')) return false
  return !path.includes('//')
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next') ?? '/admin'
  const next = isSafeRedirectPath(rawNext) ? rawNext : '/admin'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/login?error=auth_failed`)
}
