import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminActivityLog } from "@/components/admin/AdminActivityLog"
import { SessionExpiryChecker } from "@/components/admin/SessionExpiryChecker"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login?redirect=/admin')
  }

  // Sign out action
  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/auth/login')
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <SessionExpiryChecker />
      {/* Admin Header */}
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

      {/* Admin Navigation */}
      <div className="border-b bg-background/50">
        <div className="container mx-auto px-4">
          <nav className="flex gap-6 py-3 overflow-x-auto">
            <Link
              href="/admin"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/themes"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Themes
            </Link>
            <Link
              href="/admin/projects"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Projects
            </Link>
            <Link
              href="/admin/people"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              People
            </Link>
            <Link
              href="/admin/publications"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Publications
            </Link>
            <Link
              href="/admin/capabilities"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Capabilities
            </Link>
            <Link
              href="/admin/news"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              News
            </Link>
            <Link
              href="/admin/gallery"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Gallery
            </Link>
          </nav>
        </div>
      </div>

      {/* Admin Content */}
      <div className="container mx-auto px-4 py-8">{children}</div>

      {/* Activity Log - fixed at bottom */}
      <div className="container mx-auto px-4">
        <AdminActivityLog />
      </div>
    </div>
  )
}
