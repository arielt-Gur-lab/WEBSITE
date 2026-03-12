import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminActivityLog } from "@/components/admin/AdminActivityLog"
import { AdminAuthProvider } from "@/components/admin/AdminAuthContext"
import { AdminNav } from "@/components/admin/AdminNav"
import { SessionExpiryChecker } from "@/components/admin/SessionExpiryChecker"
import { getAdminAuth } from "@/lib/auth/admin-roles"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?redirect=/admin")

  const auth = await getAdminAuth()

  async function signOut() {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  return (
    <AdminAuthProvider auth={auth}>
      <div className="min-h-screen bg-muted/30">
        <SessionExpiryChecker />
        <div className="border-b bg-background">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <Link href="/admin" className="text-xl font-semibold">
                  Admin Panel
                </Link>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href="/"
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  View Public Site
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="text-sm text-muted-foreground hover:text-primary"
                  >
                    Sign Out
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        <AdminNav auth={auth} />
        <div className="container mx-auto px-4 py-8">{children}</div>
        <div className="container mx-auto px-4">
          <AdminActivityLog />
        </div>
      </div>
    </AdminAuthProvider>
  )
}
