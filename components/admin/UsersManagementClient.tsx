"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/components/ui/use-toast"
import { addAdminUser, updateAdminUserRole, setAdminUserProjects, removeAdminUser } from "@/lib/actions/admin-users"
import type { AdminRole } from "@/lib/auth/admin-roles"
import { Loader2, Plus, Trash2 } from "lucide-react"

interface UserRow {
  id: string
  email: string
  role: AdminRole
  added_at: string
  projectIds: string[]
}

interface UsersManagementClientProps {
  users: UserRow[]
  projects: { id: string; title: string; slug: string }[]
  currentAllowlistId: string
}

const ROLE_LABELS: Record<AdminRole, string> = {
  admin: "Admin",
  assistant_admin: "Assistant Admin",
  lab_partner: "Lab Partner",
}

export default function UsersManagementClient({
  users: initialUsers,
  projects,
  currentAllowlistId,
}: UsersManagementClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [users, setUsers] = useState(initialUsers)
  const [addEmail, setAddEmail] = useState("")
  const [addRole, setAddRole] = useState<AdminRole>("assistant_admin")
  const [adding, setAdding] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [projectsDialogUser, setProjectsDialogUser] = useState<UserRow | null>(null)
  const [draftProjectIds, setDraftProjectIds] = useState<string[]>([])

  async function handleAdd() {
    const email = addEmail.trim()
    if (!email) {
      toast({ variant: "destructive", title: "Enter an email" })
      return
    }
    setAdding(true)
    const res = await addAdminUser(email, addRole)
    setAdding(false)
    if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
      return
    }
    toast({ title: "User added" })
    setAddEmail("")
    if (res.data) {
      const row = res.data as { id: string; email: string; role?: AdminRole }
      setUsers((prev) => [
        ...prev,
        {
          id: row.id,
          email: row.email,
          role: row.role ?? addRole,
          added_at: new Date().toISOString(),
          projectIds: [],
        },
      ])
    }
    router.refresh()
  }

  async function handleRoleChange(allowlistId: string, role: AdminRole) {
    setUpdatingId(allowlistId)
    const res = await updateAdminUserRole(allowlistId, role)
    setUpdatingId(null)
    if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
      return
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === allowlistId ? { ...u, role, projectIds: role === "admin" ? [] : u.projectIds } : u))
    )
    toast({ title: "Role updated" })
    router.refresh()
  }

  function openProjectsDialog(user: UserRow) {
    setProjectsDialogUser(user)
    setDraftProjectIds([...user.projectIds])
  }

  async function saveProjectsDialog() {
    if (!projectsDialogUser) return
    setUpdatingId(projectsDialogUser.id)
    const res = await setAdminUserProjects(projectsDialogUser.id, draftProjectIds)
    setUpdatingId(null)
    setProjectsDialogUser(null)
    if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
      return
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === projectsDialogUser.id ? { ...u, projectIds: draftProjectIds } : u
      )
    )
    toast({ title: "Projects updated" })
    router.refresh()
  }

  function toggleProject(projectId: string) {
    setDraftProjectIds((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId]
    )
  }

  async function handleRemove(allowlistId: string) {
    if (!confirm("Remove this user from the allowlist?")) return
    setUpdatingId(allowlistId)
    const res = await removeAdminUser(allowlistId)
    setUpdatingId(null)
    if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
      return
    }
    setUsers((prev) => prev.filter((u) => u.id !== allowlistId))
    toast({ title: "User removed" })
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold mb-2">Manage Users</h1>
        <p className="text-muted-foreground">
          Add and edit admin users and their roles.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add user</CardTitle>
          <CardDescription>Add an email to the allowlist with a role.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="new-email">Email</Label>
            <Input
              id="new-email"
              type="email"
              value={addEmail}
              onChange={(e) => setAddEmail(e.target.value)}
              placeholder="user@example.org"
              className="mt-1"
            />
          </div>
          <div className="w-[180px]">
            <Label>Role</Label>
            <Select
              value={addRole}
              onValueChange={(v) => setAddRole(v as AdminRole)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">{ROLE_LABELS.admin}</SelectItem>
                <SelectItem value="assistant_admin">{ROLE_LABELS.assistant_admin}</SelectItem>
                <SelectItem value="lab_partner">{ROLE_LABELS.lab_partner}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAdd} disabled={adding}>
            {adding && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users ({users.length})</CardTitle>
          <CardDescription>Current allowlist and roles.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex flex-wrap items-center gap-4 py-3 border-b last:border-0"
              >
                <span className="font-medium min-w-[200px]">{u.email}</span>
                <Select
                  value={u.role}
                  onValueChange={(v) => handleRoleChange(u.id, v as AdminRole)}
                  disabled={updatingId === u.id}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">{ROLE_LABELS.admin}</SelectItem>
                    <SelectItem value="assistant_admin">{ROLE_LABELS.assistant_admin}</SelectItem>
                    <SelectItem value="lab_partner">{ROLE_LABELS.lab_partner}</SelectItem>
                  </SelectContent>
                </Select>
                {u.role === "lab_partner" && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {u.projectIds.length === 0
                        ? "No projects"
                        : `${u.projectIds.length} project(s)`}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openProjectsDialog(u)}
                      disabled={updatingId === u.id}
                    >
                      Assign
                    </Button>
                  </div>
                )}
                {u.role === "assistant_admin" && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {u.projectIds.length === 0
                        ? "No owned projects"
                        : `${u.projectIds.length} owned project(s)`}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openProjectsDialog(u)}
                      disabled={updatingId === u.id}
                    >
                      Assign
                    </Button>
                  </div>
                )}
                <span className="text-xs text-muted-foreground ml-auto">
                  {new Date(u.added_at).toLocaleDateString()}
                </span>
                {u.id !== currentAllowlistId && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(u.id)}
                    disabled={updatingId === u.id}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
                {u.id === currentAllowlistId && (
                  <Badge variant="secondary">You</Badge>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Dialog
        open={!!projectsDialogUser}
        onOpenChange={(open) => !open && setProjectsDialogUser(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign projects</DialogTitle>
            <DialogDescription>
              {projectsDialogUser?.email}
              {projectsDialogUser?.role === "assistant_admin"
                ? " — projects this assistant admin owns (shown on their dashboard)."
                : " — select projects this lab partner can edit."}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-60 overflow-y-auto space-y-2 py-2">
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">No projects in the site.</p>
            ) : (
              projects.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-2 cursor-pointer rounded p-2 hover:bg-muted"
                >
                  <input
                    type="checkbox"
                    checked={draftProjectIds.includes(p.id)}
                    onChange={() => toggleProject(p.id)}
                    className="rounded"
                  />
                  <span className="text-sm">{p.title}</span>
                </label>
              ))
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProjectsDialogUser(null)}>
              Cancel
            </Button>
            <Button onClick={saveProjectsDialog} disabled={updatingId === projectsDialogUser?.id}>
              {updatingId === projectsDialogUser?.id && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
