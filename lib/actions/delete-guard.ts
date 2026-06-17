"use server"

import { createClient } from "@/lib/supabase/server"
import type { AdminAuth } from "@/lib/auth/admin-roles"
import type { EntityType } from "@/lib/actions/admin-log"

export type DeleteGuardResult =
  | { allowed: true }
  | { allowed: false; error: string }
  | { allowed: false; pending: true; message: string }

/** Assistant admins must request deletion; admins delete immediately. */
export async function guardDelete(
  auth: AdminAuth | null,
  params: {
    entityType: EntityType
    entityId: string
    entityLabel: string
    userId: string
    userEmail: string
  }
): Promise<DeleteGuardResult> {
  if (!auth) return { allowed: false, error: "Forbidden" }

  if (auth.role === "admin") return { allowed: true }

  if (auth.role === "assistant_admin") {
    const supabase = await createClient()
    const { error } = await supabase.from("admin_deletion_requests").insert({
      entity_type: params.entityType,
      entity_id: params.entityId,
      entity_label: params.entityLabel,
      requested_by: params.userId,
      requested_by_email: params.userEmail,
      status: "pending",
    } as never)

    if (error) {
      if (error.code === "23505") {
        return {
          allowed: false,
          error: "A deletion request for this item is already pending admin approval.",
        }
      }
      return { allowed: false, error: error.message }
    }

    return {
      allowed: false,
      pending: true,
      message: `"${params.entityLabel}" submitted for admin approval before deletion.`,
    }
  }

  return { allowed: false, error: "Forbidden" }
}
