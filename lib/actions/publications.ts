'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getPublicationProjectIds } from '@/lib/db/queries'
import { generateAPACitation } from '@/lib/utils/citation'
import { logAdminAction } from './admin-log'
import { updatePublicationSchema } from '@/lib/schemas/server-actions'
import { getAdminAuth, canManagePublications } from '@/lib/auth/admin-roles'
import { guardDelete } from "@/lib/actions/delete-guard"

export async function savePublicationFromDOI(metadata: {
  title: string
  authors: string[]
  journal: string
  year: number
  volume?: string
  pages?: string
  abstract?: string
  doi: string
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner" || !canManagePublications(auth)) return { error: "Forbidden" }

  // Generate citation string
  const citation_string = generateAPACitation(metadata)

  // Prepare publication data
  const publicationData = {
    doi: metadata.doi,
    title: metadata.title,
    authors: metadata.authors,
    journal: metadata.journal,
    year: metadata.year,
    volume: metadata.volume || null,
    pages: metadata.pages || null,
    abstract: metadata.abstract || null,
    citation_string,
    updated_by: user.id,
  }

  // Save publication (type assertion for Supabase client)
  const { data, error } = await supabase
    .from('publications')
    // @ts-ignore - Supabase type generation issue
    .insert(publicationData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "create",
    entity_type: "publication",
    entity_id: (data as { id?: string })?.id,
    entity_label: metadata.title,
    user,
  })

  revalidatePath('/admin/publications')
  revalidatePath('/publications')
  revalidatePath('/')

  return { data, error: null }
}

export async function updatePublication(id: string, updates: unknown) {
  const parsed = updatePublicationSchema.safeParse(updates)
  if (!parsed.success) {
    return { error: 'Invalid publication data: ' + parsed.error.message }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner" || !canManagePublications(auth)) return { error: "Forbidden" }

  const { project_ids, ...rest } = parsed.data
  const updateData = {
    ...rest,
    updated_by: user.id,
  }

  const { data, error } = await supabase
    .from('publications')
    // @ts-expect-error Supabase type generation issue
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  if (project_ids !== undefined) {
    await supabase.from('publication_projects').delete().eq('publication_id', id)
    if (project_ids.length > 0) {
      await supabase
        .from('publication_projects')
        // @ts-expect-error Supabase generated types may lag schema
        .insert(project_ids.map((project_id) => ({ publication_id: id, project_id })))
    }
  }

  await logAdminAction({
    action: "update",
    entity_type: "publication",
    entity_id: id,
    entity_label: (data as { title?: string })?.title ?? "",
    user,
  })

  revalidatePath('/admin/publications')
  revalidatePath('/publications')
  revalidatePath('/')

  return { data, error: null }
}

export async function deletePublication(id: string, options?: { skipGuard?: boolean }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner" || !canManagePublications(auth)) return { error: "Forbidden" }

  const { data: existing } = await supabase.from('publications').select('title').eq('id', id).single()
  const entityLabel = (existing as { title?: string } | null)?.title ?? `Publication ${id}`

  if (!options?.skipGuard) {
    const guard = await guardDelete(auth, {
      entityType: "publication",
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
    .from('publications')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "delete",
    entity_type: "publication",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })

  revalidatePath('/admin/publications')
  revalidatePath('/publications')
  revalidatePath('/')

  return { error: null }
}

export async function fetchPublicationProjectIds(publicationId: string): Promise<string[]> {
  return getPublicationProjectIds(publicationId)
}
