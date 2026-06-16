import { z } from 'zod'

const labRole = z.enum([
  'pi', 'postdoc', 'phd_student', 'msc_student', 'tech', 'alumni',
  'research_assistant', 'lab_manager', 'undergraduate', 'visiting_scientist',
])

const profileEntityType = z.enum(['person', 'organization'])
const profileKind = z.enum(['lab_member', 'external'])

const organizationKind = z.enum(['university', 'institution'])

const relationshipRole = z.enum([
  'collaborator',
  'acknowledged',
  'company_university',
  'other_researcher',
])

const urlOrNull = z.union([
  z.string().url().max(2048),
  z.literal(''),
  z.null(),
]).transform((v) => (v === '' || v === null ? null : v))

/** Accepts full URLs, relative paths (/...), empty string, or null */
const imageUrlOrNull = z.union([
  z.string().url().max(2048),
  z.string().regex(/^\//).max(2048), // relative path e.g. /public/image.jpg
  z.literal(''),
  z.null(),
]).transform((v) => (v === '' || v === null ? null : v))

export const updatePublicationSchema = z.object({
  doi: z.string().max(256).optional().nullable(),
  title: z.string().min(1).max(2048).optional(),
  authors: z.array(z.string()).optional(),
  journal: z.string().max(512).optional(),
  year: z.number().int().min(1800).max(2100).optional(),
  volume: z.string().max(64).optional().nullable(),
  pages: z.string().max(64).optional().nullable(),
  abstract: z.string().max(10000).optional().nullable(),
  citation_string: z.string().optional(),
  pdf_url: urlOrNull.optional(),
  external_url: urlOrNull.optional(),
  project_ids: z.array(z.string().uuid()).optional(),
}).strict()

export const updatePersonSchema = z.object({
  slug: z.string().min(1).max(256).optional(),
  entity_type: profileEntityType.optional(),
  organization_kind: organizationKind.optional().nullable(),
  display_name: z.string().max(256).optional().nullable().or(z.literal('')),
  first_name: z.string().min(1).max(256).optional().nullable().or(z.literal('')),
  last_name: z.string().min(1).max(256).optional().nullable().or(z.literal('')),
  email: z.string().email().optional().nullable().or(z.literal('')),
  profile_kind: profileKind.optional(),
  affiliation_id: z.string().uuid().optional().nullable().or(z.literal('')),
  lab_role: labRole.optional().nullable(),
  orcid: z.string().max(64).optional().nullable().or(z.literal('')),
  bio: z.string().max(10000).optional().nullable().or(z.literal('')),
  image_url: imageUrlOrNull.optional(),
  image_display_width: z.number().int().min(0).max(4096).optional().nullable(),
  image_display_height: z.number().int().min(0).max(4096).optional().nullable(),
  joined_year: z.number().int().min(1900).max(2100).optional().nullable(),
  left_year: z.number().int().min(1900).max(2100).optional().nullable(),
  is_alumni: z.boolean().optional(),
  display_order: z.number().int().min(0).optional(),
  phone: z.string().max(64).optional().nullable().or(z.literal('')),
  professional_title: z.string().max(256).optional().nullable().or(z.literal('')),
  linkedin_url: urlOrNull.optional(),
  researchgate_url: urlOrNull.optional(),
  googlescholar_url: urlOrNull.optional(),
}).strict().superRefine((data, ctx) => {
  const entityType = data.entity_type ?? 'person'
  if (entityType === 'organization') {
    if (!data.display_name || !data.display_name.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Display name is required for organizations',
        path: ['display_name'],
      })
    }
  } else {
    if (data.profile_kind === 'external') {
      if (data.lab_role !== undefined && data.lab_role !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'External collaborators cannot have a lab role',
          path: ['lab_role'],
        })
      }
      return
    }
    if (data.profile_kind === 'lab_member' && data.lab_role === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Lab members require a lab role',
        path: ['lab_role'],
      })
    }
    if (data.first_name !== undefined && data.first_name !== null && data.first_name !== '' && !data.first_name.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'First name is required', path: ['first_name'] })
    }
    if (data.last_name !== undefined && data.last_name !== null && data.last_name !== '' && !data.last_name.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Last name is required', path: ['last_name'] })
    }
  }
})

export const projectPersonLinkSchema = z.object({
  person_id: z.string().uuid(),
  relationship_role: relationshipRole,
  relationship_title: z.string().max(256).optional().nullable().or(z.literal('')),
  relationship_note: z.string().max(2000).optional().nullable().or(z.literal('')),
  display_order: z.number().int().min(0).optional(),
})

export const setProjectPeopleSchema = z.array(projectPersonLinkSchema)

export const updateNewsItemSchema = z.object({
  title: z.string().min(1).max(512).optional(),
  summary: z.string().max(2000).optional().nullable(),
  content: z.string().max(50000).optional().nullable(),
  published_at: z.string().optional(),
  published_date: z.string().optional(),
  image_url: imageUrlOrNull.optional(),
  image_display_width: z.number().int().min(0).max(4096).optional().nullable(),
  image_display_height: z.number().int().min(0).max(4096).optional().nullable(),
  linked_project_id: z.string().uuid().optional().nullable().or(z.literal('')),
  linked_publication_id: z.string().uuid().optional().nullable().or(z.literal('')),
}).strict()

export const updateGalleryImageSchema = z.object({
  title: z.string().min(1).max(256).optional(),
  description: z.string().max(2000).optional().nullable().or(z.literal('')),
  image_url: z.string().max(2048).optional(),
  thumbnail_url: urlOrNull.optional(),
  image_display_width: z.number().int().min(0).max(4096).optional().nullable(),
  image_display_height: z.number().int().min(0).max(4096).optional().nullable(),
  category: z.string().max(128).optional(),
  taken_date: z.string().optional().nullable().or(z.literal('')),
  tags: z.array(z.string()).optional(),
  project_id: z.string().uuid().optional().nullable().or(z.literal('')),
}).strict()

/** Accepts URL, mailto:, relative path, empty, or null for CTA links */
const ctaUrlOrNull = z.union([
  z.string().url().max(2048),
  z.string().regex(/^mailto:/).max(2048),
  z.string().regex(/^\//).max(2048),
  z.literal(''),
  z.null(),
]).transform((v) => (v === '' || v === null ? null : v))

export const updateProjectSchema = z.object({
  title: z.string().min(1).max(512).optional(),
  slug: z.string().min(1).max(256).optional(),
  description: z.string().max(10000).optional().nullable().or(z.literal('')),
  theme_id: z.string().uuid().optional().nullable().or(z.literal('')),
  status: z.enum(['active', 'completed', 'paused']).optional(),
  start_date: z.string().optional().nullable().or(z.literal('')),
  end_date: z.string().optional().nullable().or(z.literal('')),
  funding: z.string().max(1024).optional().nullable().or(z.literal('')),
  image_url: imageUrlOrNull.optional(),
  image_display_width: z.number().int().min(0).max(4096).optional().nullable(),
  image_display_height: z.number().int().min(0).max(4096).optional().nullable(),
  intro_text: z.string().max(50000).optional().nullable().or(z.literal('')),
  content: z.string().max(100000).optional().nullable().or(z.literal('')),
  cta_heading: z.string().max(256).optional().nullable().or(z.literal('')),
  cta_text: z.string().max(2000).optional().nullable().or(z.literal('')),
  cta_button_label: z.string().max(128).optional().nullable().or(z.literal('')),
  cta_button_url: ctaUrlOrNull.optional(),
  findings: z.string().max(50000).optional().nullable().or(z.literal('')),
  external_url: ctaUrlOrNull.optional(),
  grant_url: ctaUrlOrNull.optional(),
}).strict()

export const updateCapabilitySchema = z.object({
  slug: z.string().min(1).max(256).optional(),
  name: z.string().min(1).max(256).optional(),
  description: z.string().max(5000).optional(),
  category: z.string().max(128).optional(),
  equipment: z.array(z.string()).optional().nullable(),
  image_url: imageUrlOrNull.optional(),
  image_display_width: z.number().int().min(0).max(4096).optional().nullable(),
  image_display_height: z.number().int().min(0).max(4096).optional().nullable(),
  intro_text: z.string().max(50000).optional().nullable().or(z.literal('')),
  content: z.string().max(100000).optional().nullable().or(z.literal('')),
  cta_heading: z.string().max(256).optional().nullable().or(z.literal('')),
  cta_text: z.string().max(2000).optional().nullable().or(z.literal('')),
  cta_button_label: z.string().max(128).optional().nullable().or(z.literal('')),
  cta_button_url: ctaUrlOrNull.optional(),
}).strict()
