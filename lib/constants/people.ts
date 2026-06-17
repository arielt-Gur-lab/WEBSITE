export type ProfileEntityType = 'person' | 'organization'

export type OrganizationKind = 'university' | 'institution'

export type RelationshipRole =
  | 'collaborator'
  | 'acknowledged'
  | 'company_university'
  | 'other_researcher'

export const RELATIONSHIP_ROLES: RelationshipRole[] = [
  'collaborator',
  'acknowledged',
  'company_university',
  'other_researcher',
]

export const RELATIONSHIP_ROLE_LABELS: Record<RelationshipRole, string> = {
  collaborator: 'Collaborators',
  acknowledged: 'Acknowledged People',
  company_university: 'Companies and Universities',
  other_researcher: 'Other Researchers',
}

export const RELATIONSHIP_ROLE_SINGULAR: Record<RelationshipRole, string> = {
  collaborator: 'Collaborator',
  acknowledged: 'Acknowledged',
  company_university: 'Company / University',
  other_researcher: 'Other Researcher',
}

export const LAB_ROLE_LABELS: Record<string, string> = {
  pi: 'Principal Investigator',
  postdoc: 'Postdoctoral Researcher',
  phd_student: 'PhD Student',
  msc_student: 'MSc Student',
  research_assistant: 'Research Assistant',
  lab_manager: 'Lab Manager',
  tech: 'Lab Technician',
  undergraduate: 'Undergraduate Student',
  visiting_scientist: 'Visiting Scientist',
  alumni: 'Alumni',
}

export const LAB_ROLE_ORDER = [
  'pi',
  'postdoc',
  'phd_student',
  'msc_student',
  'research_assistant',
  'lab_manager',
  'tech',
  'undergraduate',
  'visiting_scientist',
  'alumni',
] as const

export type PersonProfileRow = {
  id: string
  slug: string
  entity_type: ProfileEntityType
  organization_kind: OrganizationKind | null
  display_name: string | null
  first_name: string | null
  last_name: string | null
  email: string | null
  affiliation_id: string | null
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
}

export type ProjectPersonLink = {
  person_id: string
  relationship_role: RelationshipRole
  relationship_title: string | null
  relationship_note: string | null
  display_order: number
}

export type ProjectPersonWithProfile = PersonProfileRow & {
  relationship_role: RelationshipRole
  relationship_title: string | null
  relationship_note: string | null
  link_display_order: number
}

export function getProfileDisplayName(profile: Pick<PersonProfileRow, 'entity_type' | 'display_name' | 'first_name' | 'last_name'>): string {
  if (profile.entity_type === 'organization') {
    return profile.display_name?.trim() || 'Organization'
  }
  const first = profile.first_name?.trim() ?? ''
  const last = profile.last_name?.trim() ?? ''
  return `${first} ${last}`.trim() || 'Person'
}

export function getProfileSubtitle(profile: PersonProfileRow): string | null {
  if (profile.entity_type === 'organization') {
    return profile.professional_title?.trim() || null
  }
  return profile.professional_title?.trim() || (profile.lab_role ? LAB_ROLE_LABELS[profile.lab_role] ?? profile.lab_role : null)
}

/** Lab team members listed on /people; external profiles and organizations are not. */
export function isLabStaffMember(
  profile: Pick<PersonProfileRow, 'entity_type' | 'lab_role'>
): boolean {
  return (profile.entity_type ?? 'person') === 'person' && !!profile.lab_role
}

/** External people are public collaborator profiles, not lab roster members. */
export function isExternalPerson(
  profile: Pick<PersonProfileRow, 'entity_type' | 'lab_role'>
): boolean {
  return (profile.entity_type ?? 'person') === 'person' && !profile.lab_role
}

export function getProfilePath(
  profile: Pick<PersonProfileRow, 'entity_type' | 'organization_kind' | 'slug'>
): string {
  if ((profile.entity_type ?? 'person') === 'organization') {
    const kind = profile.organization_kind ?? 'institution'
    return kind === 'university' ? `/uni/${profile.slug}` : `/org/${profile.slug}`
  }
  return `/people/${profile.slug}`
}

export function getProfilePublicUrl(
  profile: Pick<PersonProfileRow, 'entity_type' | 'organization_kind' | 'slug'>,
  baseUrl: string
): string {
  const base = baseUrl.replace(/\/$/, '')
  return `${base}${getProfilePath(profile)}`
}
