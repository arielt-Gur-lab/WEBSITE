import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import UsersManagementClient from "@/components/admin/UsersManagementClient"

export const dynamic = "force-dynamic"

export default async function AdminUsersPage() {
  const auth = await getAdminAuth()
  if (auth?.role !== "admin") redirect("/admin")

  const supabase = await createClient()
  type AllowlistRow = { id: string; email: string; role?: string; added_at: string }
  let list: AllowlistRow[] = []
  const { data: withRole, error: roleError } = await supabase
    .from("admin_allowlist")
    .select("id, email, role, added_at")
    .order("email", { ascending: true })
  if (withRole) list = withRole as AllowlistRow[]
  if (roleError && (roleError.message?.includes("role") || roleError.message?.includes("schema cache"))) {
    const { data: withoutRole } = await supabase
      .from("admin_allowlist")
      .select("id, email, added_at")
      .order("email", { ascending: true })
    if (withoutRole) {
      list = (withoutRole as { id: string; email: string; added_at: string }[]).map((u) => ({
        ...u,
        role: "admin",
      }))
    }
  }

  const labPartnerIds = list.filter((r) => r.role === "lab_partner").map((r) => r.id)
  const assistantAdminIds = list.filter((r) => r.role === "assistant_admin").map((r) => r.id)
  const assignableIds = [...labPartnerIds, ...assistantAdminIds]
  let projectAccess: Record<string, string[]> = {}
  if (assignableIds.length > 0) {
    const { data: accessRows } = await supabase
      .from("admin_project_access")
      .select("admin_allowlist_id, project_id")
      .in("admin_allowlist_id", assignableIds)
    for (const r of accessRows || []) {
      const row = r as { admin_allowlist_id: string; project_id: string }
      if (!projectAccess[row.admin_allowlist_id])
        projectAccess[row.admin_allowlist_id] = []
      projectAccess[row.admin_allowlist_id].push(row.project_id)
    }
  }

  const { data: projectsData } = await supabase
    .from("projects")
    .select("id, title, slug")
    .order("title", { ascending: true })
  const projects = (projectsData || []) as { id: string; title: string; slug: string }[]

  const users = list.map((u) => ({
    id: u.id,
    email: u.email,
    role: (u.role ?? "admin") as "admin" | "assistant_admin" | "lab_partner",
    added_at: u.added_at,
    projectIds: projectAccess[u.id] ?? [],
  }))

  return (
    <UsersManagementClient
      users={users}
      projects={projects}
      currentAllowlistId={auth.allowlistId}
    />
  )
}
