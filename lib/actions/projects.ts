"use server"

import { createClient } from "@/lib/supabase/server"
import { getProjectPersonIds, getProjectPersonLinks, getProjectThemeIds } from "@/lib/db/queries"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { updateProjectSchema, setProjectPeopleSchema } from "@/lib/schemas/server-actions"
import { getAdminAuth, canAccessProject } from "@/lib/auth/admin-roles"
import { guardDelete } from "@/lib/actions/delete-guard"
import type { ProjectPersonLink } from "@/lib/constants/people"
import type { Database } from "@/lib/types/database"

type ProjectPeopleInsert = Database["public"]["Tables"]["project_people"]["Insert"]

const projectInsertKeys = [
  "title", "slug", "description", "theme_id", "status",
  "start_date", "end_date", "funding", "image_url",
  "image_display_width", "image_display_height",
  "intro_text", "content", "cta_heading", "cta_text",
  "cta_button_label", "cta_button_url",
  "findings", "external_url", "grant_url",
] as const

export async function createProject(data: {
  title: string
  slug: string
  description: string | null
  theme_id: string | null
  status: string
  start_date: string | null
  end_date: string | null
  funding?: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
  findings?: string | null
  external_url?: string | null
  grant_url?: string | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!auth || (auth.role !== "admin" && auth.role !== "assistant_admin")) {
    return { error: "Forbidden" }
  }

  const payload: Record<string, unknown> = {
    title: data.title,
    slug: data.slug,
    description: data.description || null,
    theme_id: data.theme_id || null,
    status: data.status,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    funding: data.funding ?? null,
    image_url: data.image_url || null,
    image_display_width: data.image_display_width ?? null,
    image_display_height: data.image_display_height ?? null,
    intro_text: data.intro_text ?? null,
    content: data.content ?? null,
    cta_heading: data.cta_heading ?? null,
    cta_text: data.cta_text ?? null,
    cta_button_label: data.cta_button_label ?? null,
    cta_button_url: data.cta_button_url ?? null,
    findings: data.findings ?? null,
    external_url: data.external_url ?? null,
    grant_url: data.grant_url ?? null,
  }

  const { data: project, error } = await supabase
    .from('projects')
    // @ts-expect-error Supabase generated types may lag schema
    .insert({
      ...payload,
      updated_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "create",
    entity_type: "project",
    entity_id: (project as { id?: string })?.id,
    entity_label: data.title,
    user,
  })

  const slug = (project as { slug?: string })?.slug
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  if (slug) revalidatePath(`/projects/${slug}`)
  
  return { data: project, error: null }
}

export async function createProjectDraft() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!auth || (auth.role !== "admin" && auth.role !== "assistant_admin")) {
    return { error: "Forbidden" }
  }

  const slug = `new-project-${crypto.randomUUID().slice(0, 8)}`
  const payload = {
    title: 'New Project',
    slug,
    description: '',
    theme_id: null,
    status: 'active',
    start_date: null,
    end_date: null,
    funding: null,
    image_url: null,
    image_display_width: null,
    image_display_height: null,
    intro_text: null,
    content: null,
    cta_heading: null,
    cta_text: null,
    cta_button_label: null,
    cta_button_url: null,
    findings: null,
    external_url: null,
    grant_url: null,
    hidden: true,
    updated_by: user.id,
  }

  const { data: project, error } = await supabase
    .from('projects')
    // @ts-expect-error Supabase generated types may lag schema
    .insert(payload)
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: 'create',
    entity_type: 'project',
    entity_id: (project as { id?: string })?.id,
    entity_label: 'New Project (draft)',
    user,
  })

  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  return { data: project as { id: string }, error: null }
}

export async function updateProject(id: string, data: {
  title?: string
  slug?: string
  description?: string | null
  theme_id?: string | null
  status?: string
  start_date?: string | null
  end_date?: string | null
  funding?: string | null
  image_url?: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
  findings?: string | null
  external_url?: string | null
  grant_url?: string | null
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!canAccessProject(auth, id)) return { error: "Forbidden" }

  const sanitized = { ...data }
  if (sanitized.theme_id === "none" || sanitized.theme_id === "") {
    sanitized.theme_id = null
  }
  const parsed = updateProjectSchema.safeParse(sanitized)
  if (!parsed.success) {
    const msg = parsed.error.errors
      .map((e) => `${e.path.join(".")}: ${e.message}`)
      .join("; ")
    return { error: msg || "Invalid data" }
  }

  const payload: Record<string, unknown> = { updated_by: user.id }
  for (const k of projectInsertKeys) {
    const v = data[k as keyof typeof data]
    if (v !== undefined) payload[k] = v === "" ? null : v
  }

  const { data: existing } = await supabase.from('projects').select('slug').eq('id', id).single()
  const oldSlug = (existing as { slug?: string } | null)?.slug

  const { data: project, error } = await supabase
    .from('projects')
    // @ts-expect-error Supabase generated types may lag schema
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "update",
    entity_type: "project",
    entity_id: id,
    entity_label: (project as { title?: string })?.title ?? "",
    user,
  })

  const newSlug = (project as { slug?: string })?.slug
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  if (newSlug) revalidatePath(`/projects/${newSlug}`)
  if (oldSlug && oldSlug !== newSlug) revalidatePath(`/projects/${oldSlug}`)
  
  return { data: project, error: null }
}

export async function deleteProject(id: string, options?: { skipGuard?: boolean }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!canAccessProject(auth, id)) return { error: "Forbidden" }

  const { data: existing } = await supabase.from('projects').select('title, slug').eq('id', id).single()
  const entityLabel = (existing as { title?: string } | null)?.title ?? `Project ${id}`

  if (!options?.skipGuard) {
    const guard = await guardDelete(auth, {
      entityType: "project",
      entityId: id,
      entityLabel,
      userId: user.id,
      userEmail: user.email ?? "",
    })
    if (!guard.allowed) {
      if ("pending" in guard && guard.pending) {
        return { error: null, pending: true, message: guard.message }
      }
      return { error: "error" in guard ? guard.error : "Forbidden" }
    }
  }

  const slug = (existing as { slug?: string } | null)?.slug

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "delete",
    entity_type: "project",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })

  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  if (slug) revalidatePath(`/projects/${slug}`)
  
  return { error: null }
}

export async function setProjectPeople(projectId: string, links: ProjectPersonLink[]) {
  const parsed = setProjectPeopleSchema.safeParse(links)
  if (!parsed.success) {
    return { error: parsed.error.errors.map((e) => e.message).join("; ") || "Invalid project people data" }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!canAccessProject(auth, projectId)) return { error: "Forbidden" }

  const { data: project } = await supabase
    .from('projects')
    .select('id, slug')
    .eq('id', projectId)
    .single()
  if (!project) return { error: 'Project not found' }

  await supabase.from('project_people').delete().eq('project_id', projectId)

  if (parsed.data.length > 0) {
    const rows: ProjectPeopleInsert[] = parsed.data.map((link, index) => ({
      project_id: projectId,
      person_id: link.person_id,
      relationship_role: link.relationship_role,
      relationship_title: link.relationship_title || null,
      relationship_note: link.relationship_note || null,
      display_order: link.display_order ?? index,
    }))
    const { error } = await supabase
      .from('project_people')
      // @ts-expect-error Supabase client may not infer project_people schema
      .insert(rows)
    if (error) return { error: error.message }
  }

  const slug = (project as { slug?: string })?.slug
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  if (slug) revalidatePath(`/projects/${slug}`)
  return { error: null }
}

export async function fetchProjectPersonLinks(projectId: string): Promise<ProjectPersonLink[]> {
  return getProjectPersonLinks(projectId)
}

export async function fetchProjectPersonIds(projectId: string): Promise<string[]> {
  return getProjectPersonIds(projectId)
}

export async function setProjectThemes(projectId: string, themeIds: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!canAccessProject(auth, projectId)) return { error: "Forbidden" }

  const { data: project } = await supabase
    .from('projects')
    .select('id, slug')
    .eq('id', projectId)
    .single()
  if (!project) return { error: 'Project not found' }

  await supabase.from('project_themes').delete().eq('project_id', projectId)

  if (themeIds.length > 0) {
    const rows = themeIds.map((theme_id) => ({ project_id: projectId, theme_id }))
    const { error } = await supabase
      .from('project_themes')
      // @ts-expect-error Supabase generated types may lag schema
      .insert(rows)
    if (error) return { error: error.message }
  }

  const slug = (project as { slug?: string })?.slug
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  if (slug) revalidatePath(`/projects/${slug}`)
  return { error: null }
}

export async function fetchProjectThemeIds(projectId: string): Promise<string[]> {
  return getProjectThemeIds(projectId)
}

export async function toggleProjectVisibility(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (!canAccessProject(auth, id)) return { error: "Forbidden" }

  const { data: row } = await supabase
    .from('projects')
    .select('hidden, slug')
    .eq('id', id)
    .single()
  if (!row) return { error: 'Project not found' }

  const r = row as { hidden?: boolean; slug?: string }
  const nextHidden = !r.hidden
  const { error } = await supabase
    .from('projects')
    // @ts-expect-error - hidden column added in migration 020
    .update({ hidden: nextHidden, updated_by: user.id })
    .eq('id', id)

  if (error) return { error: error.message }

  await logAdminAction({
    action: "update",
    entity_type: "project",
    entity_id: id,
    entity_label: `Project visibility: ${nextHidden ? "hidden" : "visible"}`,
    user,
  })

  const slug = r.slug
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  if (slug) revalidatePath(`/projects/${slug}`)
  return { data: { hidden: nextHidden }, error: null }
}

export async function updateProjectOrder(updates: { id: string; display_order: number }[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  for (const { id } of updates) {
    if (!canAccessProject(auth, id)) return { error: "Forbidden" }
  }

  for (const { id, display_order } of updates) {
    const { error } = await supabase
      .from('projects')
      // @ts-expect-error display_order added in migration 023
      .update({ display_order, updated_by: user.id })
      .eq('id', id)
    if (error) return { error: error.message }
  }

  await logAdminAction({
    action: 'update',
    entity_type: 'project',
    entity_label: 'Reorder projects',
    user,
  })

  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  return { error: null }
}
