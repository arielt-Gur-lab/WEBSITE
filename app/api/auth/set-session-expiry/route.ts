import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const DEFAULT_MINUTES = 60
const ALLOWED_MINUTES = [60, 1440]

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const cookieStore = await cookies()
  const durationCookie = cookieStore.get('admin_session_duration')?.value
  let minutes = DEFAULT_MINUTES
  if (durationCookie) {
    const parsed = parseInt(durationCookie, 10)
    if (ALLOWED_MINUTES.includes(parsed)) minutes = parsed
  }

  const expiresAt = Math.floor(Date.now() / 1000) + minutes * 60

  const response = NextResponse.json({ ok: true })
  response.cookies.set('admin_session_expires_at', String(expiresAt), {
    path: '/',
    maxAge: minutes * 60,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  response.cookies.delete('admin_session_duration')

  return response
}
