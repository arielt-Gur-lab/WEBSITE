"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/lib/types/database"
import { logAdminAction } from "./admin-log"
import { updateNewsItemSchema } from "@/lib/schemas/server-actions"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { guardDelete } from "@/lib/actions/delete-guard"

type NewsItemInsert = Database["public"]["Tables"]["news_items"]["Insert"]

export async function createNewsItem(data: {
  title: string
  summary: string | null
  content: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  published_at: string
  linked_project_id?: string | null
  linked_publication_id?: string | null
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  const linkedProjectId = data.linked_project_id ?? null
  if (auth?.role === "lab_partner" && linkedProjectId != null && !auth.allowedProjectIds?.includes(linkedProjectId)) {
    return { error: "Forbidden" }
  }

  const { published_at, ...rest } = data
  const slug =
    rest.title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '') || 'news'
  const uniqueSlug = `${slug}-${Date.now()}`
  const row: NewsItemInsert = {
    title: rest.title,
    summary: rest.summary ?? '',
    content: rest.content ?? '',
    image_url: rest.image_url,
    image_display_width: rest.image_display_width ?? null,
    image_display_height: rest.image_display_height ?? null,
    slug: uniqueSlug,
    published_date: published_at,
    linked_project_id: rest.linked_project_id ?? null,
    linked_publication_id: rest.linked_publication_id ?? null,
    updated_by: user.id,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase generated types infer 'never' for insert
  const { data: newsItem, error } = await supabase
    .from('news_items')
    .insert(row as any)
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: "create",
    entity_type: "news_item",
    entity_id: (newsItem as { id?: string })?.id,
    entity_label: rest.title,
    user,
  })

  revalidatePath('/admin/news')
  revalidatePath('/news')
  revalidatePath('/')
  return { data: newsItem, error: null }
}

export async function updateNewsItem(id: string, data: unknown) {
  const parsed = updateNewsItemSchema.safeParse(data)
  if (!parsed.success) {
    return { error: 'Invalid news item data: ' + parsed.error.message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const auth = await getAdminAuth()
  const { data: existingRow } = await supabase.from("news_items").select("linked_project_id").eq("id", id).single()
  const currentLinked = (existingRow as { linked_project_id?: string | null } | null)?.linked_project_id ?? null
  const newLinked = parsed.data.linked_project_id !== undefined
    ? (parsed.data.linked_project_id === "" ? null : parsed.data.linked_project_id)
    : currentLinked
  if (auth?.role === "lab_partner") {
    const allowed = auth.allowedProjectIds ?? []
    if (currentLinked != null && !allowed.includes(currentLinked)) return { error: "Forbidden" }
    if (newLinked != null && !allowed.includes(newLinked)) return { error: "Forbidden" }
  }

  const { published_at, published_date, ...rest } = parsed.data
  const effectiveDate = published_at ?? published_date
  const row = {
    ...rest,
    ...(effectiveDate !== undefined && { published_date: effectiveDate }),
    updated_by: user.id,
  }

  const { data: newsItem, error } = await supabase
    .from('news_items')
    // @ts-expect-error Supabase generated types infer 'never' for update
    .update(row)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }

  await logAdminAction({
    action: "update",
    entity_type: "news_item",
    entity_id: id,
    entity_label: (newsItem as { title?: string })?.title ?? "",
    user,
  })

  revalidatePath('/admin/news')
  revalidatePath('/news')
  revalidatePath('/')
  return { data: newsItem, error: null }
}

export async function deleteNewsItem(id: string, options?: { skipGuard?: boolean }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { data: existing } = await supabase.from('news_items').select('title, linked_project_id').eq('id', id).single()
  const entityLabel = (existing as { title?: string } | null)?.title ?? `News ${id}`
  const linkedProjectId = (existing as { linked_project_id?: string | null } | null)?.linked_project_id ?? null

  const auth = await getAdminAuth()
  if (auth?.role === "lab_partner" && linkedProjectId != null && !auth.allowedProjectIds?.includes(linkedProjectId)) {
    return { error: "Forbidden" }
  }

  if (!options?.skipGuard) {
    const guard = await guardDelete(auth, {
      entityType: "news_item",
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

  const { error } = await supabase.from('news_items').delete().eq('id', id)
  if (error) return { error: error.message }

  await logAdminAction({
    action: "delete",
    entity_type: "news_item",
    entity_id: id,
    entity_label: entityLabel,
    user,
  })
  
  revalidatePath('/admin/news')
  revalidatePath('/news')
  revalidatePath('/')
  return { error: null }
}
