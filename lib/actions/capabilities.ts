"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { updateCapabilitySchema } from "@/lib/schemas/server-actions"

export async function createCapability(data: {
  name: string
  description: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: capability, error } = await supabase
    .from('capabilities')
    // @ts-ignore
    .insert({ ...data, updated_by: user.id })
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
  return { data: capability, error: null }
}

export async function updateCapability(id: string, data: unknown) {
  const parsed = updateCapabilitySchema.safeParse(data)
  if (!parsed.success) {
    return { error: 'Invalid capability data: ' + parsed.error.message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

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

  revalidatePath('/admin/capabilities')
  revalidatePath('/capabilities')
  return { data: capability, error: null }
}

export async function deleteCapability(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: existing } = await supabase.from('capabilities').select('name').eq('id', id).single()
  const entityLabel = (existing as { name?: string } | null)?.name ?? `Capability ${id}`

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
  return { error: null }
}
