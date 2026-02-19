import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  const cookieStore = await cookies()
  const expiresAt = cookieStore.get('admin_session_expires_at')?.value
  if (!expiresAt) {
    return NextResponse.json({ valid: false })
  }
  const ts = parseInt(expiresAt, 10)
  const valid = !isNaN(ts) && Math.floor(Date.now() / 1000) <= ts
  return NextResponse.json({ valid })
}
