import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import DOIImport from "@/components/publications/DOIImport"
import PublicationItem from "@/components/publications/PublicationItem"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { getAdminAuth, canManagePublications } from "@/lib/auth/admin-roles"

export const dynamic = 'force-dynamic'

interface Publication {
  id: string
  doi: string | null
  title: string
  authors: string[]
  journal: string
  year: number
  volume: string | null
  pages: string | null
  abstract: string | null
  citation_string: string
  pdf_url: string | null
  external_url: string | null
  created_at: string
  updated_at: string
}

export default async function AdminPublicationsPage() {
  const auth = await getAdminAuth()
  if (!canManagePublications(auth)) redirect("/admin")

  const supabase = await createClient()
  
  // Fetch existing publications
  const { data } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false })
    .order('created_at', { ascending: false })
  
  const publications = (data as Publication[]) || []

  const { data: projects } = await supabase
    .from('projects')
    .select('id, title')
    .order('title', { ascending: true })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold mb-2">Publications</h1>
          <p className="text-muted-foreground">
            Manage research publications
          </p>
        </div>
        <Button asChild>
          <Link href="/publications">View Public Page</Link>
        </Button>
      </div>

      {/* DOI Import Section */}
      <DOIImport />

      {/* Existing Publications List */}
      <Card>
        <CardHeader>
          <CardTitle>All Publications ({publications.length})</CardTitle>
          <CardDescription>
            Recently added publications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {publications.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No publications yet. Import your first publication using DOI above.
            </p>
          ) : (
            <div className="space-y-4">
              {publications.map((pub) => (
                <PublicationItem
                  key={pub.id}
                  publication={pub}
                  projects={projects || []}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
