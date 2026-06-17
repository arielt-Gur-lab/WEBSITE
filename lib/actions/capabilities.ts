"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { updateCapabilitySchema } from "@/lib/schemas/server-actions"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { guardDelete } from "@/lib/actions/delete-guard"

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "capability"
}

export async function createCapability(data: {
  name: string
  slug?: string
  description?: string | null
  category?: string
  equipment?: string[] | null
  image_url?: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const slug = data.slug?.trim() || slugify(data.name)
  const insertData = {
    name: data.name,
    slug,
    description: data.description ?? "",
    category: data.category ?? "general",
    equipment: data.equipment ?? null,
    image_url: data.image_url ?? null,
    image_display_width: data.image_display_width ?? null,
    image_display_height: data.image_display_height ?? null,
    intro_text: data.intro_text ?? null,
    content: data.content ?? null,
    cta_heading: data.cta_heading ?? null,
    cta_text: data.cta_text ?? null,
    cta_button_label: data.cta_button_label ?? null,
    cta_button_url: data.cta_button_url ?? null,
    updated_by: user.id,
  }

  const { data: capability, error } = await supabase
    .from('capabilities')
    // @ts-ignore
    .insert(insertData)
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: "create",
    entity_type: "capability",
    entity_id: (capability as { id: string })?.id,
    entity_label: data.name,
    user,
  })

  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  revalidatePath(`/capabilities/${slug}`)
  return { data: capability, error: null }
}

export async function updateCapability(id: string, data: unknown) {
  const parsed = updateCapabilitySchema.safeParse(data)
  if (!parsed.success) {
    const msg = parsed.error.errors
      .map((e) => {
        const path = e.path.join(".")
        if (path === "cta_button_url") {
          return "Button URL must be a full URL (https://...), mailto: address, or path like /contact"
        }
        return `${path}: ${e.message}`
      })
      .join("; ")
    return { error: msg }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: capability, error } = await supabase
    .from('capabilities')
    // @ts-ignore
    .update({ ...parsed.data, updated_by: user.id })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: "update",
    entity_type: "capability",
    entity_id: id,
    entity_label: (capability as { name?: string })?.name ?? "Capability",
    user,
  })

  const slug = (capability as { slug?: string })?.slug
  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  if (slug) revalidatePath(`/capabilities/${slug}`)
  return { data: capability, error: null }
}

export async function deleteCapability(id: string, options?: { skipGuard?: boolean }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: existing } = await supabase.from('capabilities').select('name, slug').eq('id', id).single()
  const entityLabel = (existing as { name?: string } | null)?.name ?? `Capability ${id}`
  const slug = (existing as { slug?: string } | null)?.slug

  if (!options?.skipGuard) {
    const guard = await guardDelete(auth, {
      entityType: "capability",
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

  const { error } = await supabase.from('capabilities').delete().eq('id', id)
  if (error) return { error: error.message }

  await logAdminAction({
    action: "delete",
    entity_type: "capability",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })

  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  if (slug) revalidatePath(`/capabilities/${slug}`)
  return { error: null }
}

export async function toggleCapabilityVisibility(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: row } = await supabase
    .from('capabilities')
    .select('hidden, slug')
    .eq('id', id)
    .single()
  if (!row) return { error: 'Capability not found' }

  const r = row as { hidden?: boolean; slug?: string }
  const nextHidden = !r.hidden
  const { error } = await supabase
    .from('capabilities')
    // @ts-expect-error Supabase types lag migration 020 (hidden column)
    .update({ hidden: nextHidden, updated_by: user.id })
    .eq('id', id)

  if (error) return { error: error.message }

  await logAdminAction({
    action: "update",
    entity_type: "capability",
    entity_id: id,
    entity_label: `Capability visibility: ${nextHidden ? "hidden" : "visible"}`,
    user,
  })

  const slug = r.slug
  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  if (slug) revalidatePath(`/capabilities/${slug}`)
  return { data: { hidden: nextHidden }, error: null }
}

export async function updateCapabilityOrder(updates: { id: string; display_order: number }[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  for (const { id, display_order } of updates) {
    const { error } = await supabase
      .from('capabilities')
      // @ts-expect-error display_order added in migration 024
      .update({ display_order, updated_by: user.id })
      .eq('id', id)
    if (error) return { error: error.message }
  }

  await logAdminAction({
    action: 'update',
    entity_type: 'capability',
    entity_label: 'Reorder capabilities',
    user,
  })

  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  return { error: null }
}
