/** Allowed host suffixes for social/academic profile links (lowercase). */
const ALLOWED_SOCIAL_HOSTS = [
  'linkedin.com',
  'researchgate.net',
  'scholar.google.com',
  'scholar.google.co.il',
  'orcid.org',
] as const

/**
 * Returns the URL if it is a safe https URL from an allowed host; otherwise null.
 * Prevents XSS and open redirect via malicious URLs stored in the database.
 */
export function getSafeSocialUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:') return null
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    const allowed = ALLOWED_SOCIAL_HOSTS.some((suffix) => host === suffix || host.endsWith('.' + suffix))
    return allowed ? trimmed : null
  } catch {
    return null
  }
}
