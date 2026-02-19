"use server"

import { createClient } from "@/lib/supabase/server"

export type ActivityAction = "create" | "update" | "delete"
export type EntityType =
  | "theme"
  | "project"
  | "person"
  | "publication"
  | "capability"
  | "news_item"
  | "gallery_image"
  | "site_setting"

export type ActivityLogEntry = {
  id: string
  action: ActivityAction
  entity_type: EntityType
  entity_id: string | null
  entity_label: string
  user_id: string | null
  user_email: string
  details: Record<string, unknown> | null
  created_at: string
}

type LogParams = {
  action: ActivityAction
  entity_type: EntityType
  entity_id?: string
  entity_label: string
  user: { id: string; email?: string | null }
  details?: Record<string, unknown>
}

export async function logAdminAction(params: LogParams): Promise<void> {
  try {
    const supabase = await createClient()
    // @ts-ignore - Supabase type generation issue
    const { error } = await supabase.from("admin_activity_log").insert({
      action: params.action,
      entity_type: params.entity_type,
      entity_id: params.entity_id ?? null,
      entity_label: params.entity_label,
      user_id: params.user.id,
      user_email: params.user.email ?? "unknown",
      details: params.details ?? null,
    })
    if (error) {
      console.error("[admin-log] Insert failed:", error.message, error.code)
    }
  } catch (err) {
    console.error("[admin-log] Failed to log action:", err)
  }
}

export async function getAdminActivityLog(
  limit = 50
): Promise<ActivityLogEntry[]> {
  const supabase = await createClient()
  // @ts-ignore - Supabase type generation issue
  const { data, error } = await supabase
    .from("admin_activity_log")
    .select("id, action, entity_type, entity_id, entity_label, user_id, user_email, details, created_at")
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("[admin-log] Failed to fetch:", error)
    return []
  }
  return (data ?? []) as ActivityLogEntry[]
}
