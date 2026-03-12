import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import UsersManagementClient from "@/components/admin/UsersManagementClient"

export const dynamic = "force-dynamic"

export default async function AdminUsersPage() {
  const auth = await getAdminAuth()
  if (auth?.role !== "admin") redirect("/admin")

  const supabase = await createClient()
  const { data: allowlistRows } = await supabase
    .from("admin_allowlist")
    .select("id, email, role, added_at")
    .order("email", { ascending: true })

  const list = (allowlistRows || []) as Array<{
    id: string
    email: string
    role: string
    added_at: string
  }>

  const labPartnerIds = list.filter((r) => r.role === "lab_partner").map((r) => r.id)
  let projectAccess: Record<string, string[]> = {}
  if (labPartnerIds.length > 0) {
    const { data: accessRows } = await supabase
      .from("admin_project_access")
      .select("admin_allowlist_id, project_id")
      .in("admin_allowlist_id", labPartnerIds)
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
    role: u.role as "admin" | "assistant_admin" | "lab_partner",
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
