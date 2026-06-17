"use server"

import { createClient } from "@/lib/supabase/server"
import { getSiteSettings } from "@/lib/db/queries"
import { revalidatePath } from "next/cache"
import type {
  ProjectsExport,
  PeopleExportPayload,
  CapabilitiesExport,
  NewsExport,
  FullSiteExport,
  ProjectExport,
  PeopleExport,
  CapabilityExport,
  NewsItemExport,
  ThemeExport,
  ProjectPeopleLink,
} from "@/lib/export-import/schema"
import { stripMetadata } from "@/lib/export-import/schema"

function buildPersonImportRow(p: PeopleExport, resolvedAffiliationId: string | null = null) {
  const entityType = p.entity_type === "organization" ? "organization" : "person"
  if (entityType === "organization") {
    return {
      slug: p.slug,
      entity_type: "organization",
      organization_kind: p.organization_kind === "university" ? "university" : "institution",
      display_name: p.display_name ?? p.first_name ?? p.slug,
      first_name: null,
      last_name: null,
      email: p.email ?? null,
      affiliation_id: null,
      lab_role: null,
      orcid: null,
      bio: p.bio ?? null,
      image_url: p.image_url ?? null,
      image_display_width: p.image_display_width ?? null,
      image_display_height: p.image_display_height ?? null,
      joined_year: null,
      left_year: null,
      is_alumni: false,
      display_order: p.display_order ?? 0,
      phone: p.phone ?? null,
      professional_title: p.professional_title ?? null,
      linkedin_url: p.linkedin_url ?? null,
      researchgate_url: null,
      googlescholar_url: null,
    }
  }

  return {
    slug: p.slug,
    entity_type: "person",
    organization_kind: null,
    display_name: null,
    first_name: p.first_name,
    last_name: p.last_name,
    email: p.email ?? null,
    affiliation_id: resolvedAffiliationId,
    lab_role: p.lab_role ?? null,
    orcid: p.orcid ?? null,
    bio: p.bio ?? null,
    image_url: p.image_url ?? null,
    image_display_width: p.image_display_width ?? null,
    image_display_height: p.image_display_height ?? null,
    joined_year: p.lab_role ? p.joined_year ?? new Date().getFullYear() : null,
    left_year: p.lab_role ? p.left_year ?? null : null,
    is_alumni: p.lab_role ? p.is_alumni ?? false : false,
    display_order: p.display_order ?? 0,
    phone: p.phone ?? null,
    professional_title: p.professional_title ?? null,
    linkedin_url: p.linkedin_url ?? null,
    researchgate_url: p.researchgate_url ?? null,
    googlescholar_url: p.googlescholar_url ?? null,
  }
}

function buildProjectPeopleInsertRow(projectId: string, personId: string, link: ProjectPeopleLink) {
  return {
    project_id: projectId,
    person_id: personId,
    relationship_role: link.relationship_role ?? "collaborator",
    relationship_title: link.relationship_title ?? null,
    relationship_note: link.relationship_note ?? null,
    display_order: link.display_order ?? 0,
  }
}

async function requireAuth() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: "Not authenticated", supabase: null as unknown as Awaited<ReturnType<typeof createClient>> }
  }
  const { getAdminAuth } = await import("@/lib/auth/admin-roles")
  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") {
    return { error: "Forbidden", supabase: null as unknown as Awaited<ReturnType<typeof createClient>> }
  }
  return { error: null, supabase }
}

// --- Export actions ---

export async function exportProjects(): Promise<{ data?: string; error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("title", { ascending: true })

  const projectsList = (projects || []) as Array<{ id: string; slug?: string }>

  const { data: themes } = await supabase
    .from("themes")
    .select("id, slug, name, description, icon, order")
    .order("name", { ascending: true })

  const { data: ppRows } = await supabase
    .from("project_people")
    .select("project_id, person_id, relationship_role, relationship_title, relationship_note, display_order")

  const projectSlugs = new Map<string, string>()
  const personSlugs = new Map<string, string>()
  for (const p of projectsList) {
    projectSlugs.set(p.id, p.slug ?? "")
  }
  const { data: people } = await supabase.from("people").select("id, slug")
  const peopleList = (people || []) as Array<{ id: string; slug?: string }>
  for (const p of peopleList) {
    personSlugs.set(p.id, p.slug ?? "")
  }

  const project_people: ProjectPeopleLink[] = (ppRows || []).map((r) => ({
    project_slug: projectSlugs.get((r as { project_id: string }).project_id) ?? "",
    person_slug: personSlugs.get((r as { person_id: string }).person_id) ?? "",
    relationship_role: (r as { relationship_role?: string }).relationship_role ?? "collaborator",
    relationship_title: (r as { relationship_title?: string | null }).relationship_title ?? null,
    relationship_note: (r as { relationship_note?: string | null }).relationship_note ?? null,
    display_order: (r as { display_order?: number }).display_order ?? 0,
  }))

  const themeById = new Map<string, { slug: string }>()
  for (const t of themes || []) {
    themeById.set((t as { id: string }).id, { slug: (t as { slug: string }).slug })
  }

  const payload: ProjectsExport = {
    projects: (projects || []).map((p) => {
      const row = stripMetadata(p as Record<string, unknown>) as Record<string, unknown>
      const themeId = row.theme_id as string | null
      row.theme_slug = themeId ? themeById.get(themeId)?.slug ?? null : null
      delete row.theme_id
      return row as unknown as ProjectExport
    }),
    project_people,
    themes: (themes || []).map((t) =>
      stripMetadata(t as Record<string, unknown>) as unknown as ThemeExport
    ),
  }

  return { data: JSON.stringify(payload, null, 2) }
}

export async function exportPeople(): Promise<{ data?: string; error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  const { data: people } = await supabase
    .from("people")
    .select("*")
    .order("first_name", { ascending: true })
  const peopleList = (people || []) as Array<{ id: string; slug: string; affiliation_id?: string | null }>
  const slugById = new Map(peopleList.map((person) => [person.id, person.slug]))

  const payload: PeopleExportPayload = {
    people: peopleList.map((p) => {
      const row = stripMetadata(p as unknown as Record<string, unknown>) as Record<string, unknown>
      row.affiliation_slug = p.affiliation_id ? slugById.get(p.affiliation_id) ?? null : null
      return row as unknown as PeopleExport
    }),
  }

  return { data: JSON.stringify(payload, null, 2) }
}

export async function exportCapabilities(): Promise<{ data?: string; error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  const { data: capabilities } = await supabase
    .from("capabilities")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true })

  const payload: CapabilitiesExport = {
    capabilities: (capabilities || []).map((c) =>
      stripMetadata(c as Record<string, unknown>) as unknown as CapabilityExport
    ),
  }

  return { data: JSON.stringify(payload, null, 2) }
}

export async function exportNews(): Promise<{ data?: string; error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  const { data: news } = await supabase
    .from("news_items")
    .select("*")
    .order("published_date", { ascending: false })

  const projectById = new Map<string, string>()
  const { data: projRows } = await supabase.from("projects").select("id, slug")
  for (const r of projRows || []) {
    projectById.set((r as { id: string }).id, (r as { slug: string }).slug)
  }

  const payload: NewsExport = {
    news_items: (news || []).map((n) => {
      const row = stripMetadata(n as Record<string, unknown>) as Record<string, unknown>
      const pid = row.linked_project_id as string | null
      row.linked_project_slug = pid ? projectById.get(pid) ?? null : null
      delete row.linked_project_id
      return row as unknown as NewsItemExport
    }),
  }

  return { data: JSON.stringify(payload, null, 2) }
}

export async function exportFullSite(): Promise<{ data?: string; error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  const [
    themesRes,
    projectsRes,
    peopleRes,
    capabilitiesRes,
    newsRes,
    ppRes,
    siteSettings,
  ] = await Promise.all([
    supabase.from("themes").select("*").order("name", { ascending: true }),
    supabase.from("projects").select("*").order("title", { ascending: true }),
    supabase.from("people").select("*").order("first_name", { ascending: true }),
    supabase.from("capabilities").select("*").order("name", { ascending: true }),
    supabase.from("news_items").select("*").order("published_date", { ascending: false }),
    supabase.from("project_people").select("project_id, person_id, relationship_role, relationship_title, relationship_note, display_order"),
    getSiteSettings().catch(() => ({})),
  ])

  const projects = (projectsRes.data || []) as Array<{ id: string; slug?: string }>
  const people = (peopleRes.data || []) as Array<{ id: string; slug?: string }>
  const projectSlugs = new Map<string, string>()
  const personSlugs = new Map<string, string>()
  for (const p of projects) {
    projectSlugs.set(p.id, p.slug ?? "")
  }
  for (const p of people) {
    personSlugs.set(p.id, p.slug ?? "")
  }
  const personSlugByIdForExport = new Map(people.map((p) => [p.id, p.slug ?? ""]))

  const project_people: ProjectPeopleLink[] = (ppRes.data || []).map((r) => ({
    project_slug: projectSlugs.get((r as { project_id: string }).project_id) ?? "",
    person_slug: personSlugs.get((r as { person_id: string }).person_id) ?? "",
    relationship_role: (r as { relationship_role?: string }).relationship_role ?? "collaborator",
    relationship_title: (r as { relationship_title?: string | null }).relationship_title ?? null,
    relationship_note: (r as { relationship_note?: string | null }).relationship_note ?? null,
    display_order: (r as { display_order?: number }).display_order ?? 0,
  }))

  const themeByIdForExport = new Map<string, string>()
  for (const t of themesRes.data || []) {
    themeByIdForExport.set((t as { id: string }).id, (t as { slug: string }).slug)
  }

  const payload: FullSiteExport = {
    version: 1,
    exportedAt: new Date().toISOString(),
    themes: (themesRes.data || []).map((t) =>
      stripMetadata(t as Record<string, unknown>) as unknown as ThemeExport
    ),
    projects: projects.map((p) => {
      const row = stripMetadata(p as Record<string, unknown>) as Record<string, unknown>
      const themeId = row.theme_id as string | null
      row.theme_slug = themeId ? themeByIdForExport.get(themeId) ?? null : null
      delete row.theme_id
      return row as unknown as ProjectExport
    }),
    project_people,
    people: people.map((p) => {
      const row = stripMetadata(p as Record<string, unknown>) as Record<string, unknown>
      const affiliationId = row.affiliation_id as string | null
      row.affiliation_slug = affiliationId ? personSlugByIdForExport.get(affiliationId) ?? null : null
      return row as unknown as PeopleExport
    }),
    capabilities: (capabilitiesRes.data || []).map((c) =>
      stripMetadata(c as Record<string, unknown>) as unknown as CapabilityExport
    ),
    news_items: (newsRes.data || []).map((n) => {
      const row = stripMetadata(n as Record<string, unknown>) as Record<string, unknown>
      const pid = row.linked_project_id as string | null
      row.linked_project_slug = pid ? projectSlugs.get(pid) ?? null : null
      delete row.linked_project_id
      return row as unknown as NewsItemExport
    }),
    site_settings: (siteSettings as Record<string, string>) || {},
  }

  return { data: JSON.stringify(payload, null, 2) }
}

// --- Import actions ---

function randomUUID() {
  return crypto.randomUUID()
}

export async function importProjects(json: string): Promise<{ error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  let parsed: ProjectsExport
  try {
    parsed = JSON.parse(json) as ProjectsExport
  } catch {
    return { error: "Invalid JSON" }
  }
  if (!parsed || !Array.isArray(parsed.projects)) {
    return { error: "Invalid format: expected { projects, project_people }" }
  }

  const themes = parsed.themes || []
  const project_people = parsed.project_people || []

  // 1. Delete project_people first (FK), then projects
  await supabase.from("project_people").delete().neq("project_id", "00000000-0000-0000-0000-000000000000")
  await supabase.from("projects").delete().neq("id", "00000000-0000-0000-0000-000000000000")

  // 2. Build theme slug -> id map (existing + insert from payload if provided)
  const themeIdBySlug = new Map<string, string>()
  const existingThemes = (await supabase.from("themes").select("id, slug")).data || []
  for (const t of existingThemes) {
    themeIdBySlug.set((t as { slug: string }).slug, (t as { id: string }).id)
  }
  for (const t of themes) {
    if (themeIdBySlug.has(t.slug)) continue
    const id = randomUUID()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("themes").insert({
      id,
      slug: t.slug,
      name: t.name,
      description: t.description ?? "",
      icon: t.icon ?? null,
      order: t.order ?? 0,
    })
    if (!error) themeIdBySlug.set(t.slug, id)
  }

  // 3. Insert projects (use theme_slug to resolve theme_id)
  const projectIdBySlug = new Map<string, string>()
  for (const p of parsed.projects) {
    const id = randomUUID()
    const themeSlug = (p as { theme_slug?: string }).theme_slug ?? null
    const resolvedThemeId = themeSlug ? themeIdBySlug.get(themeSlug) ?? null : null

    const row = {
      id,
      slug: p.slug,
      title: p.title,
      description: p.description ?? "",
      theme_id: resolvedThemeId ?? null,
      status: p.status ?? "active",
      start_date: p.start_date ?? null,
      end_date: p.end_date ?? null,
      funding: p.funding ?? null,
      image_url: p.image_url ?? null,
      image_display_width: p.image_display_width ?? null,
      image_display_height: p.image_display_height ?? null,
      intro_text: p.intro_text ?? null,
      content: p.content ?? null,
      cta_heading: p.cta_heading ?? null,
      cta_text: p.cta_text ?? null,
      cta_button_label: p.cta_button_label ?? null,
      cta_button_url: p.cta_button_url ?? null,
      findings: p.findings ?? null,
      external_url: p.external_url ?? null,
      grant_url: p.grant_url ?? null,
      hidden: (p as { hidden?: boolean }).hidden ?? false,
      display_order: (p as { display_order?: number }).display_order ?? 0,
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("projects").insert(row)
    if (error) return { error: `Failed to insert project ${p.title}: ${String(error)}` }
    projectIdBySlug.set(p.slug, id)
  }

  // 5. Get people slugs -> ids (people may already exist from full import or we only have projects)
  const peopleRows = (await supabase.from("people").select("id, slug")).data || []
  const personIdBySlug = new Map<string, string>()
  for (const pr of peopleRows) {
    personIdBySlug.set((pr as { slug: string }).slug, (pr as { id: string }).id)
  }

  // 6. Insert project_people
  for (const link of project_people) {
    const projectId = projectIdBySlug.get(link.project_slug)
    const personId = personIdBySlug.get(link.person_slug)
    if (!projectId || !personId) continue
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("project_people").insert(buildProjectPeopleInsertRow(projectId, personId, link))
  }

  revalidatePath("/admin/projects")
  revalidatePath("/projects")
  return {}
}

export async function importPeople(json: string): Promise<{ error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  let parsed: PeopleExportPayload
  try {
    parsed = JSON.parse(json) as PeopleExportPayload
  } catch {
    return { error: "Invalid JSON" }
  }
  if (!parsed || !Array.isArray(parsed.people)) {
    return { error: "Invalid format: expected { people }" }
  }

  await supabase.from("people").delete().neq("id", "00000000-0000-0000-0000-000000000000")

  const personIdBySlug = new Map<string, string>()
  for (const p of parsed.people) {
    const row = buildPersonImportRow(p)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).from("people").insert(row).select("id, slug").single()
    if (error) {
      const label = p.display_name || `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim() || p.slug
      return { error: `Failed to insert profile ${label}: ${String(error)}` }
    }
    personIdBySlug.set((data as { slug: string }).slug, (data as { id: string }).id)
  }

  for (const p of parsed.people) {
    const affiliationSlug = p.affiliation_slug
    if (!affiliationSlug) continue
    const personId = personIdBySlug.get(p.slug)
    const affiliationId = personIdBySlug.get(affiliationSlug)
    if (!personId || !affiliationId) continue
    await (supabase as any).from("people").update({ affiliation_id: affiliationId }).eq("id", personId)
  }

  revalidatePath("/admin/people")
  revalidatePath("/people")
  revalidatePath("/collaborators")
  return {}
}

export async function importCapabilities(json: string): Promise<{ error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  let parsed: CapabilitiesExport
  try {
    parsed = JSON.parse(json) as CapabilitiesExport
  } catch {
    return { error: "Invalid JSON" }
  }
  if (!parsed || !Array.isArray(parsed.capabilities)) {
    return { error: "Invalid format: expected { capabilities }" }
  }

  await supabase.from("capabilities").delete().neq("id", "00000000-0000-0000-0000-000000000000")

  for (const c of parsed.capabilities) {
    const row = {
      slug: c.slug,
      name: c.name,
      description: c.description ?? "",
      category: c.category ?? "general",
      equipment: c.equipment ?? null,
      image_url: c.image_url ?? null,
      image_display_width: c.image_display_width ?? null,
      image_display_height: c.image_display_height ?? null,
      intro_text: c.intro_text ?? null,
      content: c.content ?? null,
      cta_heading: c.cta_heading ?? null,
      cta_text: c.cta_text ?? null,
      cta_button_label: c.cta_button_label ?? null,
      cta_button_url: c.cta_button_url ?? null,
      hidden: (c as { hidden?: boolean }).hidden ?? false,
      display_order: (c as { display_order?: number }).display_order ?? 0,
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("capabilities").insert(row)
    if (error) return { error: `Failed to insert capability ${c.name}: ${String(error)}` }
  }

  revalidatePath("/admin/capabilities")
  revalidatePath("/capabilities")
  return {}
}

export async function importNews(json: string): Promise<{ error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  let parsed: NewsExport
  try {
    parsed = JSON.parse(json) as NewsExport
  } catch {
    return { error: "Invalid JSON" }
  }
  if (!parsed || !Array.isArray(parsed.news_items)) {
    return { error: "Invalid format: expected { news_items }" }
  }

  const projectRows = (await supabase.from("projects").select("id, slug")).data || []
  const projectIdBySlug = new Map<string, string>()
  for (const p of projectRows) {
    projectIdBySlug.set((p as { slug: string }).slug, (p as { id: string }).id)
  }

  await supabase.from("news_items").delete().neq("id", "00000000-0000-0000-0000-000000000000")

  for (const n of parsed.news_items) {
    const linkedSlug = (n as { linked_project_slug?: string }).linked_project_slug
    const linkedProjectId = linkedSlug ? projectIdBySlug.get(linkedSlug) ?? null : null

    const row = {
      slug: n.slug,
      title: n.title,
      summary: n.summary ?? "",
      content: n.content ?? "",
      published_date: n.published_date,
      image_url: n.image_url ?? null,
      image_display_width: n.image_display_width ?? null,
      image_display_height: n.image_display_height ?? null,
      linked_project_id: linkedProjectId,
      linked_publication_id: n.linked_publication_id ?? null,
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("news_items").insert(row)
    if (error) return { error: `Failed to insert news ${n.title}: ${String(error)}` }
  }

  revalidatePath("/admin/news")
  revalidatePath("/news")
  return {}
}

export async function importFullSite(json: string): Promise<{ error?: string }> {
  const { error: authError, supabase } = await requireAuth()
  if (authError) return { error: authError }

  let parsed: FullSiteExport
  try {
    parsed = JSON.parse(json) as FullSiteExport
  } catch {
    return { error: "Invalid JSON" }
  }
  if (!parsed || parsed.version !== 1) {
    return { error: "Invalid format: expected { version: 1, themes, projects, people, ... }" }
  }

  // Delete in reverse dependency order
  await supabase.from("news_items").delete().neq("id", "00000000-0000-0000-0000-000000000000")
  await supabase.from("project_people").delete().neq("project_id", "00000000-0000-0000-0000-000000000000")
  await supabase.from("projects").delete().neq("id", "00000000-0000-0000-0000-000000000000")
  await supabase.from("capabilities").delete().neq("id", "00000000-0000-0000-0000-000000000000")
  await supabase.from("people").delete().neq("id", "00000000-0000-0000-0000-000000000000")
  await supabase.from("themes").delete().neq("id", "00000000-0000-0000-0000-000000000000")

  const themeIdBySlug = new Map<string, string>()
  for (const t of parsed.themes || []) {
    const id = randomUUID()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("themes").insert({
      id,
      slug: t.slug,
      name: t.name,
      description: t.description ?? "",
      icon: t.icon ?? null,
      order: t.order ?? 0,
    })
    if (!error) themeIdBySlug.set(t.slug, id)
  }

  const personIdBySlug = new Map<string, string>()
  for (const p of parsed.people || []) {
    const id = randomUUID()
    const row = { id, ...buildPersonImportRow(p) }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("people").insert(row)
    if (!error) personIdBySlug.set(p.slug, id)
  }

  for (const p of parsed.people || []) {
    const affiliationSlug = p.affiliation_slug
    if (!affiliationSlug) continue
    const personId = personIdBySlug.get(p.slug)
    const affiliationId = personIdBySlug.get(affiliationSlug)
    if (!personId || !affiliationId) continue
    await (supabase as any).from("people").update({ affiliation_id: affiliationId }).eq("id", personId)
  }

  for (const c of parsed.capabilities || []) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("capabilities").insert({
        slug: c.slug,
        name: c.name,
        description: c.description ?? "",
        category: c.category ?? "general",
        equipment: c.equipment ?? null,
        image_url: c.image_url ?? null,
        image_display_width: c.image_display_width ?? null,
        image_display_height: c.image_display_height ?? null,
        intro_text: c.intro_text ?? null,
        content: c.content ?? null,
        cta_heading: c.cta_heading ?? null,
        cta_text: c.cta_text ?? null,
        cta_button_label: c.cta_button_label ?? null,
        cta_button_url: c.cta_button_url ?? null,
        hidden: (c as { hidden?: boolean }).hidden ?? false,
        display_order: (c as { display_order?: number }).display_order ?? 0,
      })
    if (error) return { error: `Failed to insert capability ${c.name}: ${String(error)}` }
  }

  const projectIdBySlug = new Map<string, string>()
  for (const p of parsed.projects || []) {
    const id = randomUUID()
    const themeSlug = (p as { theme_slug?: string }).theme_slug ?? null
    const themeId = themeSlug ? themeIdBySlug.get(themeSlug) ?? null : null

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("projects").insert({
        id,
        slug: p.slug,
        title: p.title,
        description: p.description ?? "",
        theme_id: themeId,
        status: p.status ?? "active",
        start_date: p.start_date ?? null,
        end_date: p.end_date ?? null,
        funding: p.funding ?? null,
        image_url: p.image_url ?? null,
        image_display_width: p.image_display_width ?? null,
        image_display_height: p.image_display_height ?? null,
        intro_text: p.intro_text ?? null,
        content: p.content ?? null,
        cta_heading: p.cta_heading ?? null,
        cta_text: p.cta_text ?? null,
        cta_button_label: p.cta_button_label ?? null,
        cta_button_url: p.cta_button_url ?? null,
        findings: p.findings ?? null,
        external_url: p.external_url ?? null,
        grant_url: p.grant_url ?? null,
        hidden: (p as { hidden?: boolean }).hidden ?? false,
        display_order: (p as { display_order?: number }).display_order ?? 0,
      })
    if (error) return { error: `Failed to insert project ${p.title}: ${String(error)}` }
    projectIdBySlug.set(p.slug, id)
  }

  for (const link of parsed.project_people || []) {
    const projectId = projectIdBySlug.get(link.project_slug)
    const personId = personIdBySlug.get(link.person_slug)
    if (!projectId || !personId) continue
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("project_people").insert(buildProjectPeopleInsertRow(projectId, personId, link))
  }

  for (const n of parsed.news_items || []) {
    const linkedSlug = (n as { linked_project_slug?: string }).linked_project_slug
    const linkedProjectId = linkedSlug ? projectIdBySlug.get(linkedSlug) ?? null : null

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("news_items").insert({
      slug: n.slug,
      title: n.title,
      summary: n.summary ?? "",
      content: n.content ?? "",
      published_date: n.published_date,
      image_url: n.image_url ?? null,
      image_display_width: n.image_display_width ?? null,
      image_display_height: n.image_display_height ?? null,
      linked_project_id: linkedProjectId ?? null,
      linked_publication_id: n.linked_publication_id ?? null,
    })
    if (error) return { error: `Failed to insert news ${n.title}: ${String(error)}` }
  }

  for (const [key, value] of Object.entries(parsed.site_settings || {})) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" })
  }

  revalidatePath("/", "layout")
  return {}
}
