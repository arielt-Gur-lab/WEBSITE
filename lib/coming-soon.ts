export const COMING_SOON_HEADER = "x-gurlab-coming-soon"
export const COMING_SOON_PATH = "/coming-soon"
export const OFFICIAL_PRODUCTION_HOST = "gurlab.sri.org.il"

const ALLOWED_PRODUCTION_ASSETS = new Set([
  "/lab-logo.png",
  "/Shamir.png",
  "/favicon.ico",
])

export function normalizeHost(hostHeader: string | null): string {
  if (!hostHeader) return ""
  return hostHeader
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/\.$/, "")
    .replace(/:\d+$/, "")
}

export function requestHost(headers: Headers): string {
  return normalizeHost(headers.get("host") || headers.get("x-forwarded-host"))
}

export function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "::1"
}

export function isComingSoonEnabled(headers: Headers): boolean {
  if (process.env.COMING_SOON_ENABLED === "false") return false

  const branch = process.env.VERCEL_GIT_COMMIT_REF
  // DEV and every other non-main branch keep the full website.
  if (branch && branch !== "main") return false

  const host = requestHost(headers)
  if (host && isLocalHost(host)) return false
  if (host === "gurlab.vercel.app") return false

  if (host === OFFICIAL_PRODUCTION_HOST || host === "www.gurlab.sri.org.il") {
    return true
  }

  // main Production stays gated even when an internal request has no Host header.
  if (branch === "main" && process.env.VERCEL_ENV === "production") return true

  return false
}

export function isAllowedComingSoonAsset(pathname: string): boolean {
  return ALLOWED_PRODUCTION_ASSETS.has(pathname) || pathname.startsWith("/_next/static/")
}

export function isPublicFileRequest(pathname: string): boolean {
  return pathname.startsWith("/_next/image") || /\.[a-zA-Z0-9]+$/.test(pathname)
}
