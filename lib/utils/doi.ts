/**
 * Validates and normalizes a DOI string
 * @param doi - The DOI string to validate
 * @returns Normalized DOI or null if invalid
 */
export function validateDOI(doi: string): string | null {
  // Remove common prefixes and whitespace
  const cleaned = doi
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
  
  // DOI format: 10.xxxx/yyyy (simplified validation)
  const doiRegex = /^10\.\d{4,}\/\S+$/
  
  if (doiRegex.test(cleaned)) {
    return cleaned
  }
  
  return null
}

/**
 * Normalize DOI to standard format
 * @param doi - The DOI string
 * @returns Normalized DOI string
 */
export function normalizeDOI(doi: string): string {
  return validateDOI(doi) || doi
}

/**
 * Get DOI URL
 * @param doi - The DOI string
 * @returns Full DOI URL
 */
export function getDOIUrl(doi: string): string {
  const normalized = normalizeDOI(doi)
  return `https://doi.org/${normalized}`
}
