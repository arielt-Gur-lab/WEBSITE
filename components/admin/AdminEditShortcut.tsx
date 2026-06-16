import Link from "next/link"
import { Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { canAccessProject, getAdminAuth } from "@/lib/auth/admin-roles"

interface AdminEditShortcutProps {
  href: string
  label?: string
  projectId?: string
  className?: string
}

export default async function AdminEditShortcut({
  href,
  label = "Edit",
  projectId,
  className,
}: AdminEditShortcutProps) {
  const auth = await getAdminAuth()
  if (!auth) return null

  if (projectId) {
    if (!canAccessProject(auth, projectId)) return null
  } else if (auth.role === "lab_partner") {
    return null
  }

  return (
    <Button size="sm" variant="outline" className={className} asChild>
      <Link href={href}>
        <Edit className="mr-2 h-4 w-4" aria-hidden />
        {label}
      </Link>
    </Button>
  )
}
