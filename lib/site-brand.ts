export const DEFAULT_SITE_LOGO = "/lab-logo.png"
export const DEFAULT_SITE_ICON = "/favicon.ico"

/** Keep only same-site paths and http(s) URLs. Anything else falls back. */
export function resolveSiteAssetUrl(value: string | undefined | null, fallback: string): string {
  const trimmed = (value ?? "").trim()
  if (!trimmed) return fallback
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed
  try {
    const url = new URL(trimmed)
    if (url.protocol === "https:" || url.protocol === "http:") return trimmed
  } catch {
    // ignore invalid URLs
  }
  return fallback
}

/** Pathname of a same-site asset, without query string. Null for external URLs. */
export function siteAssetPath(value: string | undefined | null): string | null {
  const resolved = (value ?? "").trim()
  if (!resolved.startsWith("/") || resolved.startsWith("//")) return null
  return resolved.split("?")[0] || null
}
