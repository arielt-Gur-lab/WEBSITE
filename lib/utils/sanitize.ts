/**
 * Sanitizes HTML/JATS XML content to plain text
 * Strips all XML/HTML tags and converts entities
 */
export function sanitizeAbstract(abstract: string | null | undefined): string {
  if (!abstract) return ''
  
  let cleaned = abstract
  
  // Remove XML/HTML tags
  cleaned = cleaned.replace(/<[^>]*>/g, '')
  
  // Convert common HTML entities
  const entities: Record<string, string> = {
    '&lt;': '<',
    '&gt;': '>',
    '&amp;': '&',
    '&quot;': '"',
    '&#39;': "'",
    '&nbsp;': ' ',
  }
  
  Object.entries(entities).forEach(([entity, char]) => {
    cleaned = cleaned.replace(new RegExp(entity, 'g'), char)
  })
  
  // Normalize whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim()
  
  return cleaned
}

/**
 * Truncates text to a specified length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}
