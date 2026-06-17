"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { guardDelete } from "@/lib/actions/delete-guard"

export async function createTheme(data: {
  name: string
  slug: string
  description: string | null
  icon: string | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: theme, error } = await supabase
    .from('themes')
    // @ts-ignore - Supabase type generation issue
    .insert({
      ...data,
      updated_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "create",
    entity_type: "theme",
    entity_id: (theme as { id?: string })?.id,
    entity_label: data.name,
    user,
  })

  revalidatePath('/admin/themes')
  revalidatePath('/')
  revalidatePath('/projects')
  
  return { data: theme, error: null }
}

export async function updateTheme(id: string, data: {
  name?: string
  slug?: string
  description?: string | null
  icon?: string | null
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: theme, error } = await supabase
    .from('themes')
    // @ts-ignore - Supabase type generation issue
    .update({
      ...data,
      updated_by: user.id,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "update",
    entity_type: "theme",
    entity_id: id,
    entity_label: (theme as { name?: string })?.name ?? "",
    user,
  })

  revalidatePath('/admin/themes')
  revalidatePath('/')
  revalidatePath('/projects')
  
  return { data: theme, error: null }
}

export async function deleteTheme(id: string, options?: { skipGuard?: boolean }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: existing } = await supabase.from('themes').select('name').eq('id', id).single()
  const entityLabel = (existing as { name?: string } | null)?.name ?? `Theme ${id}`

  if (!options?.skipGuard) {
    const guard = await guardDelete(auth, {
      entityType: "theme",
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

  const { error } = await supabase
    .from('themes')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "delete",
    entity_type: "theme",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })

  revalidatePath('/admin/themes')
  revalidatePath('/')
  revalidatePath('/projects')
  
  return { error: null }
}

export async function updateThemeOrder(updates: { id: string; order: number }[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  for (const { id, order } of updates) {
    const { error } = await supabase
      .from('themes')
      // @ts-expect-error order column exists; Supabase types may lag
      .update({ order, updated_by: user.id })
      .eq('id', id)
    if (error) return { error: error.message }
  }

  await logAdminAction({
    action: 'update',
    entity_type: 'theme',
    entity_label: 'Reorder themes',
    user,
  })

  revalidatePath('/admin/themes')
  revalidatePath('/')
  revalidatePath('/projects')
  return { error: null }
}
