import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import PublicationsList from "@/components/publications/PublicationsList"
import { getPublications } from "@/lib/db/queries"

export const revalidate = 3600 // ISR: revalidate every hour

export const metadata: Metadata = {
  title: "Publications | Plant Pathology Lab",
  description: "Peer-reviewed research publications from our lab.",
}

export default async function PublicationsPage() {
  // Fetch publications from database
  const publications = await getPublications()

  return (
    <>
      <PageHeader
        title="Publications"
        description="Peer-reviewed research publications from our lab."
      />
      <ContentSection>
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
          <PublicationsList publications={publications} />
        )}
      </ContentSection>
    </>
  )
}
