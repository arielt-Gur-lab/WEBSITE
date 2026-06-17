import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: any) {
          cookiesToSet.forEach(({ name, value, options }: any) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }: any) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // refreshing the auth token
  const { data: { user } } = await supabase.auth.getUser()

  // Check if accessing admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/auth/login'
      url.searchParams.set('redirect', request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }

    // Check admin session expiry (1h or 24h chosen at login)
    const expiresAtCookie = request.cookies.get('admin_session_expires_at')?.value
    if (expiresAtCookie) {
      const expiresAt = parseInt(expiresAtCookie, 10)
      if (!isNaN(expiresAt) && Math.floor(Date.now() / 1000) > expiresAt) {
        const url = request.nextUrl.clone()
        url.pathname = '/auth/login'
        url.searchParams.set('redirect', request.nextUrl.pathname)
        url.searchParams.set('expired', '1')
        const redirectResponse = NextResponse.redirect(url)
        redirectResponse.cookies.delete('admin_session_expires_at')
        // Clear Supabase auth cookies
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
        const projectRef = supabaseUrl ? new URL(supabaseUrl).hostname.split('.')[0] : ''
        if (projectRef) {
          redirectResponse.cookies.delete(`sb-${projectRef}-auth-token`)
          redirectResponse.cookies.delete(`sb-${projectRef}-auth-token.0`)
          redirectResponse.cookies.delete(`sb-${projectRef}-auth-token.1`)
        }
        return redirectResponse
      }
    }

    const { data: allowed } = await supabase
      .from('admin_allowlist')
      .select('email')
      .ilike('email', user.email ?? '')
      .single()

    if (!allowed) {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
