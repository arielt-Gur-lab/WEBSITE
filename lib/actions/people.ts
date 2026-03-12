"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { updatePersonSchema } from "@/lib/schemas/server-actions"
import { getAdminAuth } from "@/lib/auth/admin-roles"

export async function createPerson(data: {
  first_name: string
  last_name: string
  slug: string
  email: string | null
  lab_role: string
  orcid: string | null
  bio: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  joined_year: number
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

  const { data: person, error } = await supabase
    .from('people')
    // @ts-ignore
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
    entity_type: "person",
    entity_id: (person as { id?: string })?.id,
    entity_label: `${data.first_name} ${data.last_name}`.trim(),
    user,
  })

  revalidatePath('/admin/people')
  revalidatePath('/people')
  
  return { data: person, error: null }
}

export async function updatePerson(id: string, data: unknown) {
  const parsed = updatePersonSchema.safeParse(data)
  if (!parsed.success) {
    return { error: 'Invalid person data: ' + parsed.error.message }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: person, error } = await supabase
    .from('people')
    // @ts-ignore
    .update({
      ...parsed.data,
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
    entity_type: "person",
    entity_id: id,
    entity_label: `${(person as { first_name?: string }).first_name ?? ""} ${(person as { last_name?: string }).last_name ?? ""}`.trim(),
    user,
  })

  revalidatePath('/admin/people')
  revalidatePath('/people')
  
  return { data: person, error: null }
}

export async function deletePerson(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner") return { error: "Forbidden" }

  const { data: existing } = await supabase.from('people').select('first_name, last_name').eq('id', id).single()
  const ex = existing as { first_name?: string; last_name?: string } | null
  const entityLabel = ex ? `${ex.first_name ?? ""} ${ex.last_name ?? ""}`.trim() : `Person ${id}`

  const { error } = await supabase
    .from('people')
    .delete()
    .eq('id', id)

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

  revalidatePath('/admin/people')
  revalidatePath('/people')
  
  return { error: null }
}
