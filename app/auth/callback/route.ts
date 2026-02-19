import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const DEFAULT_SESSION_MINUTES = 60
const MAX_SESSION_MINUTES = 1440

/** Validates that `path` is a safe relative path (no open redirect). */
function isSafeRedirectPath(path: string): boolean {
  if (!path || path[0] !== '/') return false
  if (path.startsWith('//') || path.startsWith('/\\')) return false
  return !path.includes('//')
}

function parseSessionDuration(cookieHeader: string | null): number {
  if (!cookieHeader) return DEFAULT_SESSION_MINUTES
  const match = cookieHeader.match(/admin_session_duration=(\d+)/)
  if (!match) return DEFAULT_SESSION_MINUTES
  const minutes = parseInt(match[1], 10)
  if (minutes !== 60 && minutes !== 1440) return DEFAULT_SESSION_MINUTES
  return Math.min(minutes, MAX_SESSION_MINUTES)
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
      const durationMinutes = parseSessionDuration(request.headers.get('cookie'))
      const expiresAt = Math.floor(Date.now() / 1000) + durationMinutes * 60

      const response = NextResponse.redirect(`${origin}${next}`)
      response.cookies.set('admin_session_expires_at', String(expiresAt), {
        path: '/',
        maxAge: durationMinutes * 60,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })
      response.cookies.delete('admin_session_duration')
      return response
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=auth_failed`)
}
