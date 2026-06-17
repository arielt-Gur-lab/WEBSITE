"use server"

import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/service"
import { revalidatePath } from "next/cache"
import { getAdminAuth, canManageUsers } from "@/lib/auth/admin-roles"
import type { AdminRole } from "@/lib/auth/admin-roles"

function getAllowlistWriteClient() {
  return createServiceClient()
}

export async function addAdminUser(email: string, role: AdminRole) {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return { error: "Forbidden" }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Not authenticated" }

  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail) return { error: "Email is required" }

  const writeClient = getAllowlistWriteClient() ?? supabase

  const { data, error } = await writeClient
    .from("admin_allowlist")
    .insert({
      email: normalizedEmail,
      role,
      added_by: user.id,
    } as never)
    .select("id, email, role")
    .single()

  if (error) {
    if (error.code === "23505") return { error: "User already in allowlist" }
    if (error.message?.includes("role") || error.message?.includes("schema cache")) {
      const { data: fallbackData, error: fallbackError } = await writeClient
        .from("admin_allowlist")
        .insert({ email: normalizedEmail, added_by: user.id } as never)
        .select("id, email")
        .single()
      if (fallbackError) {
        if (fallbackError.code === "23505") return { error: "User already in allowlist" }
        return { error: fallbackError.message }
      }
      revalidatePath("/admin/users")
      revalidatePath("/admin")
      const row = fallbackData as { id: string; email: string } | null
      return { data: row ? { id: row.id, email: row.email, role } : null, error: null }
    }
    return { error: error.message }
  }
  revalidatePath("/admin/users")
  revalidatePath("/admin")
  return { data, error: null }
}

export async function updateAdminUserRole(
  allowlistId: string,
  role: AdminRole
) {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return { error: "Forbidden" }

  const writeClient = getAllowlistWriteClient() ?? (await createClient())
  const { data, error } = await writeClient
    .from("admin_allowlist")
    .update({ role } as never)
    .eq("id", allowlistId)
    .select("id, role")
    .maybeSingle()

  if (error) {
    const msg = error.message ?? ""
    if (msg.includes("role") || msg.includes("schema cache")) {
      return { error: "Roles require DB migration. Run migration 031 then in SQL Editor: NOTIFY pgrst, 'reload schema';" }
    }
    return { error: error.message }
  }

  if (!data) {
    return { error: "Role was not saved. Ensure you are a full admin and migration 041 is applied." }
  }

  revalidatePath("/admin/users")
  revalidatePath("/admin")
  return { error: null }
}

export async function setAdminUserProjects(
  allowlistId: string,
  projectIds: string[]
) {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return { error: "Forbidden" }

  const writeClient = getAllowlistWriteClient() ?? (await createClient())

  const { error: deleteError } = await writeClient
    .from("admin_project_access")
    .delete()
    .eq("admin_allowlist_id", allowlistId)

  if (deleteError) return { error: deleteError.message }

  if (projectIds.length > 0) {
    const rows = projectIds.map((project_id) => ({
      admin_allowlist_id: allowlistId,
      project_id,
    }))
    const { error } = await writeClient.from("admin_project_access").insert(rows as never)
    if (error) return { error: error.message }
  }
  revalidatePath("/admin/users")
  revalidatePath("/admin")
  return { error: null }
}

export async function removeAdminUser(allowlistId: string) {
  const auth = await getAdminAuth()
  if (!canManageUsers(auth)) return { error: "Forbidden" }
  if (auth?.allowlistId === allowlistId) return { error: "Cannot remove yourself" }

  const writeClient = getAllowlistWriteClient() ?? (await createClient())
  const { data, error } = await writeClient
    .from("admin_allowlist")
    .delete()
    .eq("id", allowlistId)
    .select("id")
    .maybeSingle()

  if (error) return { error: error.message }
  if (!data) return { error: "User was not removed." }

  revalidatePath("/admin/users")
  revalidatePath("/admin")
  return { error: null }
}
