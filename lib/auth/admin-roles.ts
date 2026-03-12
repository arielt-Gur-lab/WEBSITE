import { createClient } from "@/lib/supabase/server"

export type AdminRole = "admin" | "assistant_admin" | "lab_partner"

export interface AdminAuth {
  role: AdminRole
  allowlistId: string
  /** For lab_partner: project IDs they may edit. For admin/assistant_admin: null = all projects. */
  allowedProjectIds: string[] | null
}

/**
 * Get the current user's admin allowlist entry and, for lab_partner, their assigned project IDs.
 * Returns null if user is not authenticated or not in the allowlist.
 */
export async function getAdminAuth(): Promise<AdminAuth | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) return null

  const { data: row } = await supabase
    .from("admin_allowlist")
    .select("id, role")
    .eq("email", user.email)
    .single()

  if (!row) return null
  const role = (row as { id: string; role?: AdminRole }).role ?? "admin"
  const allowlistId = (row as { id: string }).id

  if (role === "lab_partner") {
    const { data: accessRows } = await supabase
      .from("admin_project_access")
      .select("project_id")
      .eq("admin_allowlist_id", allowlistId)
    const allowedProjectIds = (accessRows ?? []).map(
      (r: { project_id: string }) => r.project_id
    )
    return { role, allowlistId, allowedProjectIds }
  }

  return { role, allowlistId, allowedProjectIds: null }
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
