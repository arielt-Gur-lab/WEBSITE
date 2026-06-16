/**
 * Export/Import schema types and validation helpers.
 * Uses slug for join tables to avoid ID coupling across exports.
 * Strips created_at/updated_at/updated_by for portability.
 */

// Omit metadata fields for export
const METADATA_KEYS = ["created_at", "updated_at", "updated_by", "id"] as const

export type ThemeExport = Omit<
  {
    slug: string
    name: string
    description: string
    icon: string | null
    order: number
  },
  never
>

export type ProjectExport = Omit<
  {
    slug: string
    title: string
    description: string
    theme_slug: string | null
    status: string
    start_date: string | null
    end_date: string | null
    funding: string | null
    image_url: string | null
    image_display_width: number | null
    image_display_height: number | null
    intro_text: string | null
    content: string | null
    cta_heading: string | null
    cta_text: string | null
    cta_button_label: string | null
    cta_button_url: string | null
    findings: string | null
    external_url: string | null
    grant_url: string | null
    hidden?: boolean
    display_order?: number
  },
  never
>

export type ProjectPeopleLink = {
  project_slug: string
  person_slug: string
  relationship_role?: string
  relationship_title?: string | null
  relationship_note?: string | null
  display_order?: number
}

export type PeopleExport = Omit<
  {
    slug: string
    entity_type: string
    organization_kind: string | null
    display_name: string | null
    first_name: string | null
    last_name: string | null
    email: string | null
    affiliation_id?: string | null
    affiliation_slug?: string | null
    lab_role: string | null
    orcid: string | null
    bio: string | null
    image_url: string | null
    image_display_width: number | null
    image_display_height: number | null
    joined_year: number | null
    left_year: number | null
    is_alumni: boolean
    display_order: number
    phone: string | null
    professional_title: string | null
    linkedin_url: string | null
    researchgate_url: string | null
    googlescholar_url: string | null
  },
  never
>

export type CapabilityExport = Omit<
  {
    slug: string
    name: string
    description: string
    category: string
    equipment: string[] | null
    image_url: string | null
    image_display_width: number | null
    image_display_height: number | null
    intro_text: string | null
    content: string | null
    cta_heading: string | null
    cta_text: string | null
    cta_button_label: string | null
    cta_button_url: string | null
    hidden?: boolean
    display_order?: number
  },
  never
>

export type NewsItemExport = Omit<
  {
    slug: string
    title: string
    summary: string
    content: string
    published_date: string
    image_url: string | null
    image_display_width: number | null
    image_display_height: number | null
    linked_project_slug: string | null
    linked_publication_id: string | null
  },
  never
>

// Section exports (per managing page)
export type ProjectsExport = {
  projects: ProjectExport[]
  project_people: ProjectPeopleLink[]
  themes?: ThemeExport[]
}

export type PeopleExportPayload = {
  people: PeopleExport[]
}

export type CapabilitiesExport = {
  capabilities: CapabilityExport[]
}

export type NewsExport = {
  news_items: NewsItemExport[]
}

// Full site export (dashboard)
export type FullSiteExport = {
  version: 1
  exportedAt: string
  themes: ThemeExport[]
  projects: ProjectExport[]
  project_people: ProjectPeopleLink[]
  people: PeopleExport[]
  capabilities: CapabilityExport[]
  news_items: NewsItemExport[]
  site_settings: Record<string, string>
}

// Strip metadata from a row for export
export function stripMetadata<T extends Record<string, unknown>>(
  row: T,
  extraKeys: string[] = []
): Omit<T, typeof METADATA_KEYS[number] | (typeof extraKeys)[number]> {
  const keysToStrip = new Set([...METADATA_KEYS, ...extraKeys])
  const out = { ...row }
  for (const k of Array.from(keysToStrip)) {
    delete (out as Record<string, unknown>)[k]
  }
  return out as Omit<T, typeof METADATA_KEYS[number] | (typeof extraKeys)[number]>
}
