import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/types/database'
import type { ProjectPersonLink, ProjectPersonWithProfile, RelationshipRole } from '@/lib/constants/people'
import { isLabStaffMember } from '@/lib/constants/people'

type ThemesRow = Database['public']['Tables']['themes']['Row']
type ProjectsRow = Database['public']['Tables']['projects']['Row']
type PeopleRow = Database['public']['Tables']['people']['Row']
type PublicationsRow = Database['public']['Tables']['publications']['Row']
type CapabilitiesRow = Database['public']['Tables']['capabilities']['Row']
type NewsItemRow = Database['public']['Tables']['news_items']['Row']
type ProjectPeopleRow = Database['public']['Tables']['project_people']['Row']

export type NewsItemWithPublishedAt = Omit<NewsItemRow, 'published_date'> & {
  published_at: string
}

export type PublicationWithRelations = PublicationsRow & {
  projectIds: string[]
  themeIds: string[]
}

export type ProfileAffiliation = Pick<
  PeopleRow,
  'id' | 'slug' | 'entity_type' | 'organization_kind' | 'display_name' | 'professional_title'
>

export type ProfileWithAffiliation = PeopleRow & {
  affiliation: ProfileAffiliation | null
}

export async function getThemes(): Promise<ThemesRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('themes')
    .select('*')
    .order('order', { ascending: true })
    .order('name', { ascending: true })
  return (data || []) as ThemesRow[]
}

export type ProjectWithThemes = ProjectsRow & {
  theme: ThemesRow | null
  researchAreaIds: string[]
  themes: ThemesRow[]
}

export async function getProjects(): Promise<ProjectWithThemes[]> {
  const supabase = await createClient()
  // Query without theme embed first - embed can fail if schema cache stale or relation name differs
  const query = supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
    .order('title', { ascending: true })
  let { data, error } = await query
  if (error) {
    const fallback = await supabase.from('projects').select('*').order('title', { ascending: true })
    if (fallback.error) return []
    data = fallback.data
  }
  const rows = (data || []) as (ProjectsRow & { theme: ThemesRow | null })[]
  const visible = rows.filter((r) => (r as { hidden?: boolean }).hidden !== true)
  let linkRows: { project_id: string; theme_id: string }[] = []
  try {
    const { data: links, error: linksErr } = await supabase.from('project_themes').select('project_id, theme_id')
    linkRows = linksErr ? [] : ((links || []) as { project_id: string; theme_id: string }[])
  } catch {
    // project_themes may not exist if migration 025 not yet applied
  }
  const projectToThemes = new Map<string, string[]>()
  for (const l of linkRows) {
    const arr = projectToThemes.get(l.project_id) ?? []
    arr.push(l.theme_id)
    projectToThemes.set(l.project_id, arr)
  }
  const allThemes = await getThemes()
  const themeById = new Map(allThemes.map((t) => [t.id, t]))
  const result = visible.map((r) => {
    const ids = projectToThemes.get(r.id) ?? []
    const themeIds = ids.length > 0 ? ids : (r.theme_id ? [r.theme_id] : [])
    const themes = themeIds.map((tid) => themeById.get(tid)).filter(Boolean) as ThemesRow[]
    const theme = themes[0] ?? null
    return {
      ...r,
      theme,
      researchAreaIds: themeIds,
      themes,
    } as ProjectWithThemes
  })
  return result
}

export async function getProjectBySlug(
  slug: string
): Promise<(ProjectsRow & { theme: ThemesRow | null }) | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  const row = data as (ProjectsRow & { theme?: ThemesRow | null }) | null
  if (!row || (row as { hidden?: boolean }).hidden) return null
  const theme = row.theme_id ? (await getThemes()).find((t) => t.id === row!.theme_id) ?? null : null
  return { ...row, theme }
}

export async function getProjectByIdForAdmin(
  id: string
): Promise<(ProjectsRow & { theme: ThemesRow | null }) | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  const row = (data || null) as (ProjectsRow & { theme?: ThemesRow | null }) | null
  if (!row) return null
  const themes = await getThemes()
  const theme = row.theme_id ? themes.find((t) => t.id === row.theme_id) ?? null : null
  return { ...row, theme }
}

export async function getProjectThemeIds(projectId: string): Promise<string[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('project_themes')
    .select('theme_id')
    .eq('project_id', projectId)
  return ((data || []) as { theme_id: string }[]).map((r) => r.theme_id)
}

export async function getProjectPersonLinks(projectId: string): Promise<ProjectPersonLink[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('project_people')
    .select('person_id, relationship_role, relationship_title, relationship_note, display_order')
    .eq('project_id', projectId)
    .order('display_order', { ascending: true })
  return ((data || []) as ProjectPeopleRow[]).map((row) => ({
    person_id: row.person_id,
    relationship_role: row.relationship_role as RelationshipRole,
    relationship_title: row.relationship_title,
    relationship_note: row.relationship_note,
    display_order: row.display_order,
  }))
}

export async function getProjectPersonIds(projectId: string): Promise<string[]> {
  const links = await getProjectPersonLinks(projectId)
  return links.map((l) => l.person_id)
}

export async function getProjectPeople(projectId: string): Promise<ProjectPersonWithProfile[]> {
  const supabase = await createClient()
  const { data: links } = await supabase
    .from('project_people')
    .select('person_id, relationship_role, relationship_title, relationship_note, display_order')
    .eq('project_id', projectId)
    .order('display_order', { ascending: true })
  const linkRows = (links || []) as ProjectPeopleRow[]
  if (linkRows.length === 0) return []
  const ids = linkRows.map((r) => r.person_id)
  const { data: people } = await supabase
    .from('people')
    .select('*')
    .in('id', ids)
  const peopleById = new Map(((people || []) as PeopleRow[]).map((p) => [p.id, p]))
  return linkRows
    .map((link) => {
      const person = peopleById.get(link.person_id)
      if (!person) return null
      return {
        ...person,
        entity_type: (person.entity_type ?? 'person') as 'person' | 'organization',
        relationship_role: link.relationship_role as RelationshipRole,
        relationship_title: link.relationship_title,
        relationship_note: link.relationship_note,
        link_display_order: link.display_order,
      }
    })
    .filter(Boolean) as ProjectPersonWithProfile[]
}

export async function getPublicationProjectIds(publicationId: string): Promise<string[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('publication_projects')
    .select('project_id')
    .eq('publication_id', publicationId)
  return ((data || []) as { project_id: string }[]).map((r) => r.project_id)
}

export async function getProjectPublications(projectId: string): Promise<PublicationsRow[]> {
  const supabase = await createClient()
  const { data: links } = await supabase
    .from('publication_projects')
    .select('publication_id')
    .eq('project_id', projectId)
  const ids = ((links || []) as { publication_id: string }[]).map((r) => r.publication_id)
  if (ids.length === 0) return []
  const { data: pubs } = await supabase
    .from('publications')
    .select('*')
    .in('id', ids)
    .order('year', { ascending: false })
  return (pubs || []) as PublicationsRow[]
}

export async function getNewsItemsByProjectId(
  projectId: string
): Promise<NewsItemRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('*')
    .eq('linked_project_id', projectId)
    .order('published_date', { ascending: false })
  return (data || []) as NewsItemRow[]
}

export async function getPeople(): Promise<PeopleRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('people')
    .select('*')
    .order('entity_type', { ascending: true })
    .order('display_order', { ascending: true })
    .order('first_name', { ascending: true })
  return (data || []) as PeopleRow[]
}

async function attachAffiliations(profiles: PeopleRow[]): Promise<ProfileWithAffiliation[]> {
  const affiliationIds = Array.from(
    new Set(profiles.map((profile) => profile.affiliation_id).filter(Boolean))
  ) as string[]

  if (affiliationIds.length === 0) {
    return profiles.map((profile) => ({ ...profile, affiliation: null }))
  }

  const supabase = await createClient()
  const { data: affiliations } = await supabase
    .from('people')
    .select('id, slug, entity_type, organization_kind, display_name, professional_title')
    .in('id', affiliationIds)

  const affiliationById = new Map(
    ((affiliations || []) as ProfileAffiliation[]).map((affiliation) => [
      affiliation.id,
      affiliation,
    ])
  )

  return profiles.map((profile) => ({
    ...profile,
    affiliation: profile.affiliation_id ? affiliationById.get(profile.affiliation_id) ?? null : null,
  }))
}

export async function getProfilesForDiscovery(): Promise<ProfileWithAffiliation[]> {
  const profiles = await getPeople()
  const discoveryProfiles = profiles.filter((profile) => {
    const entityType = profile.entity_type ?? 'person'
    return entityType === 'organization' || !isLabStaffMember(profile)
  })
  return attachAffiliations(discoveryProfiles)
}

export async function getPersonBySlug(slug: string): Promise<PeopleRow | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('people')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  return (data || null) as PeopleRow | null
}

export async function getProfileAffiliation(
  affiliationId: string | null
): Promise<ProfileAffiliation | null> {
  if (!affiliationId) return null
  const supabase = await createClient()
  const { data } = await supabase
    .from('people')
    .select('id, slug, entity_type, organization_kind, display_name, professional_title')
    .eq('id', affiliationId)
    .maybeSingle()
  return (data || null) as ProfileAffiliation | null
}

export async function getAffiliationOrganizations(): Promise<ProfileAffiliation[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('people')
    .select('id, slug, entity_type, organization_kind, display_name, professional_title')
    .eq('entity_type', 'organization')
    .order('display_name', { ascending: true })
  return (data || []) as ProfileAffiliation[]
}

export type PersonProjectLink = {
  project: { id: string; slug: string; title: string }
  relationship_role: RelationshipRole
  relationship_title: string | null
  relationship_note: string | null
}

export async function getProjectsForPerson(personId: string): Promise<PersonProjectLink[]> {
  const supabase = await createClient()
  const { data: links } = await supabase
    .from('project_people')
    .select('project_id, relationship_role, relationship_title, relationship_note, display_order')
    .eq('person_id', personId)
    .order('display_order', { ascending: true })
  const linkRows = (links || []) as ProjectPeopleRow[]
  if (linkRows.length === 0) return []
  const projectIds = linkRows.map((l) => l.project_id)
  const { data: projects } = await supabase
    .from('projects')
    .select('id, slug, title, hidden')
    .in('id', projectIds)
  const projectById = new Map(
    ((projects || []) as { id: string; slug: string; title: string; hidden?: boolean }[])
      .filter((p) => p.hidden !== true)
      .map((p) => [p.id, p])
  )
  return linkRows
    .map((link) => {
      const project = projectById.get(link.project_id)
      if (!project) return null
      return {
        project: { id: project.id, slug: project.slug, title: project.title },
        relationship_role: link.relationship_role as RelationshipRole,
        relationship_title: link.relationship_title,
        relationship_note: link.relationship_note,
      }
    })
    .filter(Boolean) as PersonProjectLink[]
}

export async function getPublications(): Promise<PublicationsRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false })
    .order('created_at', { ascending: false })
  return (data || []) as PublicationsRow[]
}

export async function getPublicationsWithRelations(): Promise<PublicationWithRelations[]> {
  const supabase = await createClient()
  const { data: publications } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false })
    .order('created_at', { ascending: false })

  const rows = (publications || []) as PublicationsRow[]
  if (rows.length === 0) return []

  const publicationIds = rows.map((publication) => publication.id)
  const [{ data: projectLinks }, { data: themeLinks }] = await Promise.all([
    supabase
      .from('publication_projects')
      .select('publication_id, project_id')
      .in('publication_id', publicationIds),
    supabase
      .from('publication_themes')
      .select('publication_id, theme_id')
      .in('publication_id', publicationIds),
  ])

  const projectIdsByPublication = new Map<string, string[]>()
  for (const link of (projectLinks || []) as { publication_id: string; project_id: string }[]) {
    const ids = projectIdsByPublication.get(link.publication_id) ?? []
    ids.push(link.project_id)
    projectIdsByPublication.set(link.publication_id, ids)
  }

  const themeIdsByPublication = new Map<string, string[]>()
  for (const link of (themeLinks || []) as { publication_id: string; theme_id: string }[]) {
    const ids = themeIdsByPublication.get(link.publication_id) ?? []
    ids.push(link.theme_id)
    themeIdsByPublication.set(link.publication_id, ids)
  }

  return rows.map((publication) => ({
    ...publication,
    projectIds: projectIdsByPublication.get(publication.id) ?? [],
    themeIds: themeIdsByPublication.get(publication.id) ?? [],
  }))
}

function missingDisplayOrderColumn(error: { code?: string; message?: string } | null) {
  if (!error) return false
  return error.code === '42703' || /display_order/i.test(error.message || '')
}

/** All capabilities, including hidden ones. Falls back to name order when display_order is not migrated yet. */
export async function getAllCapabilities(): Promise<CapabilitiesRow[]> {
  const supabase = await createClient()
  const ordered = await supabase
    .from('capabilities')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true })

  if (!ordered.error) return (ordered.data || []) as CapabilitiesRow[]
  if (!missingDisplayOrderColumn(ordered.error)) return []

  const fallback = await supabase
    .from('capabilities')
    .select('*')
    .order('name', { ascending: true })
  return (fallback.data || []) as CapabilitiesRow[]
}

export async function getCapabilities(): Promise<CapabilitiesRow[]> {
  const rows = await getAllCapabilities()
  return rows.filter((r) => (r as { hidden?: boolean }).hidden !== true)
}

export async function getCapabilityBySlug(
  slug: string
): Promise<CapabilitiesRow | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('capabilities')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  const row = data as CapabilitiesRow | null
  if (!row || (row as { hidden?: boolean }).hidden) return null
  return row
}

export async function getNewsItems(): Promise<NewsItemWithPublishedAt[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('*')
    .order('published_date', { ascending: false })
  const items = (data || []) as NewsItemRow[]
  return items.map((item) => ({
    ...item,
    published_at: item.published_date,
  }))
}

export async function getNewsItemBySlug(slug: string): Promise<NewsItemWithPublishedAt | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('id, slug, title, summary, content, image_url, image_display_width, image_display_height, published_date, created_at, updated_at')
    .eq('slug', slug)
    .maybeSingle()
  if (!data) return null
  const d = data as Record<string, unknown>
  return {
    ...d,
    image_url: (d.image_url ?? null) as string | null,
    published_at: d.published_date ?? d.published_at,
  } as NewsItemWithPublishedAt
}

export async function getNewsItemByIdForAdmin(
  id: string
): Promise<(NewsItemWithPublishedAt & { linked_project_id?: string | null; linked_publication_id?: string | null }) | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('news_items')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (!data) return null
  const row = data as NewsItemRow & Record<string, unknown>
  return {
    ...row,
    published_at: row.published_date,
    linked_project_id: row.linked_project_id ?? null,
    linked_publication_id: row.linked_publication_id ?? null,
  } as NewsItemWithPublishedAt & { linked_project_id?: string | null; linked_publication_id?: string | null }
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  const supabase = await createClient()
  const { data } = await supabase.from("site_settings").select("key, value")
  const out: Record<string, string> = {}
  for (const row of (data || []) as { key: string; value: string }[]) {
    out[row.key] = row.value ?? ""
  }
  return out
}

export async function getGalleryImages(projectId?: string) {
  const supabase = await createClient()
  let query = supabase
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })
    .order('taken_date', { ascending: false })
  if (projectId) {
    query = query.eq('project_id', projectId)
  }
  const { data } = await query
  return (data || []) as any[]
}

export async function getGalleryImagesByProjectId(projectId: string) {
  return getGalleryImages(projectId)
}

/** Projects that have at least one gallery image (for gallery filter) */
export async function getProjectsWithGalleryImages(): Promise<{ id: string; slug: string; title: string }[]> {
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('gallery_images')
    .select('project_id')
    .not('project_id', 'is', null)
  const projectIds = Array.from(new Set((rows || []).map((r: { project_id: string }) => r.project_id).filter(Boolean)))
  if (projectIds.length === 0) return []
  const { data: projects } = await supabase
    .from('projects')
    .select('id, slug, title')
    .in('id', projectIds)
  return (projects || []) as { id: string; slug: string; title: string }[]
}
