import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { getGalleryImages, getProjectsWithGalleryImages } from "@/lib/db/queries"
import GalleryGrid from "@/components/gallery/GalleryGrid"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Gallery | Plant Pathology Lab",
  description: "Photos from our lab, field work, and research activities.",
}

export default async function GalleryPage() {
  const [images, projectsWithImages] = await Promise.all([
    getGalleryImages(),
    getProjectsWithGalleryImages(),
  ])

  return (
    <>
      <PageHeader
        title="Gallery"
        description="Photos from our lab, field work, and research activities."
      />
      <ContentSection>
        {images.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No images in the gallery yet.</p>
          </div>
        ) : (
          <GalleryGrid images={images} projects={projectsWithImages} />
        )}
      </ContentSection>
    </>
  )
}
