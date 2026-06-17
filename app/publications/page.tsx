import { Suspense } from "react"
import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import PublicationsList from "@/components/publications/PublicationsList"
import AdminEditShortcut from "@/components/admin/AdminEditShortcut"
import { getProjects, getPublicationsWithRelations, getThemes } from "@/lib/db/queries"

export const revalidate = 3600 // ISR: revalidate every hour

export const metadata: Metadata = {
  title: "Publications | Plant Pathology Lab",
  description: "Peer-reviewed research publications from our lab.",
}

export default async function PublicationsPage() {
  const [publications, projects, themes] = await Promise.all([
    getPublicationsWithRelations(),
    getProjects(),
    getThemes(),
  ])

  return (
    <>
      <PageHeader
        title="Publications"
        description="Peer-reviewed research publications from our lab."
      />
      <ContentSection>
        <div className="mb-6 flex justify-end">
          <AdminEditShortcut href="/admin/publications" label="Manage publications" />
        </div>
        {publications.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">
              No publications yet.
            </p>
            <p className="text-sm text-muted-foreground">
              Import your first publication using the admin panel.
            </p>
          </div>
        ) : (
          <Suspense fallback={<div className="min-h-[300px] animate-pulse rounded-lg bg-muted/30" />}>
            <PublicationsList
              publications={publications}
              projects={projects.map((project) => ({ id: project.id, title: project.title }))}
              themes={themes.map((theme) => ({ id: theme.id, name: theme.name }))}
            />
          </Suspense>
        )}
      </ContentSection>
    </>
  )
}
