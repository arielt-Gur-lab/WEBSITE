import { updateSession } from '@/lib/supabase/middleware'
import { NextResponse, type NextRequest } from 'next/server'
import {
  COMING_SOON_HEADER,
  COMING_SOON_PATH,
  isAllowedComingSoonAsset,
  isComingSoonEnabled,
  isPublicFileRequest,
} from '@/lib/coming-soon'

function withComingSoonHeaders(response: NextResponse) {
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

function comingSoonNotFound() {
  return withComingSoonHeaders(
    new NextResponse('Not found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  )
}

function rewriteToComingSoon(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(COMING_SOON_HEADER, '1')
  const url = request.nextUrl.clone()
  url.pathname = COMING_SOON_PATH
  url.search = ''
  return withComingSoonHeaders(
    NextResponse.rewrite(url, {
      request: { headers: requestHeaders },
    })
  )
}

export async function middleware(request: NextRequest) {
  if (isComingSoonEnabled(request.headers)) {
    const { pathname } = request.nextUrl

    if (pathname === '/robots.txt') {
      return withComingSoonHeaders(
        new NextResponse('User-agent: *\nDisallow: /\n', {
          status: 200,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      )
    }

    if (pathname === '/sitemap.xml' || pathname.startsWith('/api/')) {
      return comingSoonNotFound()
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return comingSoonNotFound()
    }

    if (isAllowedComingSoonAsset(pathname)) {
      return NextResponse.next()
    }

    if (isPublicFileRequest(pathname)) {
      return comingSoonNotFound()
    }

    return rewriteToComingSoon(request)
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except Next.js static assets.
     * Public files stay reachable for the full site, and the Coming Soon
     * gate decides which of those files remain available on production.
     */
    '/((?!_next/static).*)',
  ],
}
