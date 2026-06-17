"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/service"
import { getAdminAuth, canManageUsers } from "@/lib/auth/admin-roles"
import { deleteTheme } from "@/lib/actions/themes"
import { deleteProject } from "@/lib/actions/projects"
import { deletePerson } from "@/lib/actions/people"
import { deletePublication } from "@/lib/actions/publications"
import { deleteCapability } from "@/lib/actions/capabilities"
import { deleteNewsItem } from "@/lib/actions/news"
import { deleteGalleryImage } from "@/lib/actions/gallery"
import type { EntityType } from "@/lib/actions/admin-log"

export type DeletionRequest = {
  id: string
  entity_type: string
  entity_id: string
  entity_label: string
  requested_by_email: string
  status: string
  created_at: string
}

export async function getPendingDeletionRequests(): Promise<DeletionRequest[]> {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("admin_deletion_requests")
    .select("id, entity_type, entity_id, entity_label, requested_by_email, status, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[deletion-requests] fetch failed:", error.message)
    return []
  }
  return (data ?? []) as DeletionRequest[]
}

async function executeApprovedDelete(entityType: string, entityId: string) {
  switch (entityType as EntityType) {
    case "theme":
      return deleteTheme(entityId, { skipGuard: true })
    case "project":
      return deleteProject(entityId, { skipGuard: true })
    case "person":
      return deletePerson(entityId, { skipGuard: true })
    case "publication":
      return deletePublication(entityId, { skipGuard: true })
    case "capability":
      return deleteCapability(entityId, { skipGuard: true })
    case "news_item":
      return deleteNewsItem(entityId, { skipGuard: true })
    case "gallery_image":
      return deleteGalleryImage(entityId, { skipGuard: true })
    default:
      return { error: `Unknown entity type: ${entityType}` }
  }
}

export async function approveDeletionRequest(requestId: string) {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return { error: "Forbidden" }

  const supabase = createServiceClient() ?? (await createClient())
  const { data: request, error: fetchError } = await supabase
    .from("admin_deletion_requests")
    .select("*")
    .eq("id", requestId)
    .eq("status", "pending")
    .single()

  if (fetchError || !request) {
    return { error: fetchError?.message ?? "Request not found" }
  }

  const row = request as {
    entity_type: string
    entity_id: string
    entity_label: string
  }

  const deleteResult = await executeApprovedDelete(row.entity_type, row.entity_id)
  if (deleteResult.error) {
    return { error: deleteResult.error }
  }

  const {
    data: { user },
  } = await (await createClient()).auth.getUser()

  const { error: updateError } = await supabase
    .from("admin_deletion_requests")
    .update({
      status: "approved",
      reviewed_by: user?.id ?? null,
      reviewed_at: new Date().toISOString(),
    } as never)
    .eq("id", requestId)

  if (updateError) return { error: updateError.message }

  revalidatePath("/admin")
  return { error: null }
}

export async function rejectDeletionRequest(requestId: string) {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return { error: "Forbidden" }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const { error } = await supabase
    .from("admin_deletion_requests")
    .update({
      status: "rejected",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    } as never)
    .eq("id", requestId)
    .eq("status", "pending")

  if (error) return { error: error.message }

  revalidatePath("/admin")
  return { error: null }
}
