"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { updatePersonSchema } from "@/lib/schemas/server-actions"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { guardDelete } from "@/lib/actions/delete-guard"
import { getProfileDisplayName, getProfilePath } from "@/lib/constants/people"
import type { Database } from "@/lib/types/database"

type PeopleInsert = Database["public"]["Tables"]["people"]["Insert"]
type PeopleUpdate = Database["public"]["Tables"]["people"]["Update"]

function normalizePersonPayload(data: Record<string, unknown>) {
  const entityType = (data.entity_type as string) ?? "person"
  const out: Record<string, unknown> = { ...data }
  const profileKind = out.profile_kind as "lab_member" | "external" | undefined
  delete out.profile_kind

  for (const key of ["email", "orcid", "bio", "phone", "professional_title", "linkedin_url", "researchgate_url", "googlescholar_url", "display_name", "affiliation_id"]) {
    if (out[key] === "") out[key] = null
  }

  if (entityType === "organization") {
    out.entity_type = "organization"
    out.first_name = null
    out.last_name = null
    out.lab_role = null
    out.affiliation_id = null
    out.orcid = null
    out.researchgate_url = null
    out.googlescholar_url = null
    out.is_alumni = false
    out.left_year = null
    if (out.joined_year === undefined) out.joined_year = null
    out.organization_kind = out.organization_kind ?? "institution"
  } else {
    out.entity_type = "person"
    out.display_name = null
    out.organization_kind = null
    const isExternal = profileKind === "external" || out.lab_role === null
    if (isExternal) {
      out.lab_role = null
      out.joined_year = null
      out.left_year = null
      out.is_alumni = false
    } else {
      out.affiliation_id = null
      if (!out.joined_year) out.joined_year = new Date().getFullYear()
      if (!out.lab_role) out.lab_role = "phd_student"
    }
  }

  return out
}

async function validateOrganizationAffiliation(
  supabase: Awaited<ReturnType<typeof createClient>>,
  affiliationId: unknown
): Promise<string | null> {
  if (!affiliationId) return null

  const { data, error } = await supabase
    .from("people")
    .select("entity_type, organization_kind")
    .eq("id", affiliationId as string)
    .maybeSingle()

  if (error) return error.message
  const row = data as { entity_type?: string; organization_kind?: string | null } | null
  if (!row || row.entity_type !== "organization") {
    return "Affiliation must be an existing organization"
  }

  return null
}

async function revalidateProfilePaths(profile: {
  slug?: string | null
  entity_type?: string | null
  organization_kind?: string | null
}) {
  revalidatePath("/admin/people")
  revalidatePath("/people")
  revalidatePath("/collaborators")
  if (!profile.slug) return
  revalidatePath(getProfilePath({
    slug: profile.slug,
    entity_type: (profile.entity_type ?? "person") as "person" | "organization",
    organization_kind: (profile.organization_kind ?? null) as "university" | "institution" | null,
  }))
  revalidatePath(`/people/${profile.slug}`)
  revalidatePath(`/uni/${profile.slug}`)
  revalidatePath(`/org/${profile.slug}`)
}

export async function createPerson(data: {
  entity_type?: "person" | "organization"
  organization_kind?: "university" | "institution" | null
  display_name?: string | null
  first_name?: string | null
  last_name?: string | null
  slug: string
  email: string | null
  profile_kind?: "lab_member" | "external"
  affiliation_id?: string | null
  lab_role?: string | null
  orcid: string | null
  bio: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  joined_year?: number | null
  left_year?: number | null
  is_alumni?: boolean
  phone?: string | null
  professional_title?: string | null
  linkedin_url?: string | null
  researchgate_url?: string | null
  googlescholar_url?: string | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const payload = normalizePersonPayload(data as Record<string, unknown>) as PeopleInsert
  const affiliationError = await validateOrganizationAffiliation(supabase, payload.affiliation_id)
  if (affiliationError) return { error: affiliationError }

  const { data: person, error } = await supabase
    .from("people")
    // @ts-expect-error Supabase client may not infer extended people schema
    .insert({
      ...payload,
      updated_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  const row = person as {
    id?: string
    slug?: string
    entity_type?: string
    organization_kind?: string | null
    display_name?: string | null
    first_name?: string | null
    last_name?: string | null
  }

  await logAdminAction({
    action: "create",
    entity_type: "person",
    entity_id: row?.id,
    entity_label: getProfileDisplayName({
      entity_type: (row.entity_type ?? "person") as "person" | "organization",
      display_name: row.display_name ?? null,
      first_name: row.first_name ?? null,
      last_name: row.last_name ?? null,
    }),
    user,
  })

  await revalidateProfilePaths(row)
  return { data: person, error: null }
}

export async function updatePerson(id: string, data: unknown) {
  const parsed = updatePersonSchema.safeParse(data)
  if (!parsed.success) {
    return { error: "Invalid person data: " + parsed.error.message }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: existing } = await supabase
    .from("people")
    .select("slug, entity_type, organization_kind")
    .eq("id", id)
    .single()
  const old = existing as {
    slug?: string
    entity_type?: string
    organization_kind?: string | null
  } | null

  const payload = normalizePersonPayload(parsed.data as Record<string, unknown>) as PeopleUpdate
  const affiliationError = await validateOrganizationAffiliation(supabase, payload.affiliation_id)
  if (affiliationError) return { error: affiliationError }

  const { data: person, error } = await supabase
    .from("people")
    // @ts-expect-error Supabase client may not infer extended people schema
    .update({
      ...payload,
      updated_by: user.id,
    })
    .eq("id", id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  const row = person as {
    slug?: string
    entity_type?: string
    organization_kind?: string | null
    display_name?: string | null
    first_name?: string | null
    last_name?: string | null
  }

  await logAdminAction({
    action: "update",
    entity_type: "person",
    entity_id: id,
    entity_label: getProfileDisplayName({
      entity_type: (row.entity_type ?? "person") as "person" | "organization",
      display_name: row.display_name ?? null,
      first_name: row.first_name ?? null,
      last_name: row.last_name ?? null,
    }),
    user,
  })

  await revalidateProfilePaths(row)
  if (old?.slug && old.slug !== row.slug) {
    await revalidateProfilePaths({ ...old, slug: old.slug })
  }

  return { data: person, error: null }
}

export async function deletePerson(id: string, options?: { skipGuard?: boolean }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: existing } = await supabase
    .from("people")
    .select("first_name, last_name, display_name, entity_type, organization_kind, slug")
    .eq("id", id)
    .single()
  const ex = existing as {
    first_name?: string | null
    last_name?: string | null
    display_name?: string | null
    entity_type?: string
    organization_kind?: string | null
    slug?: string
  } | null
  const entityLabel = ex
    ? getProfileDisplayName({
        entity_type: (ex.entity_type ?? "person") as "person" | "organization",
        display_name: ex.display_name ?? null,
        first_name: ex.first_name ?? null,
        last_name: ex.last_name ?? null,
      })
    : `Person ${id}`

  if (!options?.skipGuard) {
    const guard = await guardDelete(auth, {
      entityType: "person",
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

  const { error } = await supabase.from("people").delete().eq("id", id)

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "delete",
    entity_type: "person",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })

  if (ex) await revalidateProfilePaths(ex)
  return { error: null }
}
