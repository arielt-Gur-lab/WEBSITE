import { createClient } from "@/lib/supabase/server"

export type AdminRole = "admin" | "assistant_admin" | "lab_partner"

export interface AdminAuth {
  role: AdminRole
  allowlistId: string
  /** Assigned project IDs (lab_partner edit scope; assistant_admin ownership display). Null = all / unassigned. */
  allowedProjectIds: string[] | null
}

/**
 * Get the current user's admin allowlist entry and, for lab_partner, their assigned project IDs.
 * Tries select("id", "role") first; on schema cache / role column error, falls back to select("id") and treats as admin.
 */
export async function getAdminAuth(): Promise<AdminAuth | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) return null

  const { data: row, error } = await supabase
    .from("admin_allowlist")
    .select("id, role")
    .ilike("email", user.email)
    .single()

  if (error && (error.message?.includes("role") || error.message?.includes("schema cache"))) {
    const { data: fallbackRow } = await supabase
      .from("admin_allowlist")
      .select("id")
      .ilike("email", user.email)
      .single()
    if (fallbackRow) {
      const allowlistId = (fallbackRow as { id: string }).id
      return { role: "admin", allowlistId, allowedProjectIds: null }
    }
  }

  if (row) {
    const role = (row as { id: string; role?: AdminRole }).role ?? "admin"
    const allowlistId = (row as { id: string }).id

    if (role === "lab_partner" || role === "assistant_admin") {
      const { data: accessRows } = await supabase
        .from("admin_project_access")
        .select("project_id")
        .eq("admin_allowlist_id", allowlistId)
      const allowedProjectIds = (accessRows ?? []).map(
        (r: { project_id: string }) => r.project_id
      )
      return {
        role,
        allowlistId,
        allowedProjectIds: allowedProjectIds.length > 0 ? allowedProjectIds : null,
      }
    }

    return { role, allowlistId, allowedProjectIds: null }
  }

  if (error) {
    const { data: fallbackRow } = await supabase
      .from("admin_allowlist")
      .select("id")
      .ilike("email", user.email)
      .single()
    if (fallbackRow) {
      const allowlistId = (fallbackRow as { id: string }).id
      return { role: "admin", allowlistId, allowedProjectIds: null }
    }
  }

  return null
}

export function isFullAdmin(auth: AdminAuth | null): boolean {
  return auth?.role === "admin"
}

export function canManageSiteSettings(auth: AdminAuth | null): boolean {
  return auth?.role === "admin"
}

export function canManageUsers(auth: AdminAuth | null): boolean {
  return auth?.role === "admin"
}

export function canManagePublications(auth: AdminAuth | null): boolean {
  return auth?.role === "admin"
}

export function canAccessProject(
  auth: AdminAuth | null,
  projectId: string
): boolean {
  if (!auth) return false
  if (auth.role === "admin" || auth.role === "assistant_admin") return true
  if (auth.role === "lab_partner" && auth.allowedProjectIds) {
    return auth.allowedProjectIds.includes(projectId)
  }
  return false
}

/** For lab_partner returns their project IDs; for admin/assistant returns null (all). */
export function getAllowedProjectIds(auth: AdminAuth | null): string[] | null {
  if (!auth) return null
  return auth.allowedProjectIds
}
