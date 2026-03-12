import { createClient } from "@/lib/supabase/server"
import GalleryClient from "@/components/gallery/GalleryClient"
import { getAdminAuth } from "@/lib/auth/admin-roles"

export const dynamic = "force-dynamic"

export default async function AdminGalleryPage() {
  const supabase = await createClient()
  const auth = await getAdminAuth()

  const [{ data: images }, { data: projects }] = await Promise.all([
    supabase
      .from("gallery_images")
      .select("*")
      .order("display_order", { ascending: true })
      .order("taken_date", { ascending: false }),
    supabase.from("projects").select("id, slug, title").order("title", { ascending: true }),
  ])

  let filteredImages = images || []
  let projectList = (projects || []) as { id: string; slug: string; title: string }[]
  if (auth?.role === "lab_partner" && auth.allowedProjectIds?.length) {
    const ids = new Set(auth.allowedProjectIds)
    filteredImages = filteredImages.filter(
      (img: { project_id?: string | null }) =>
        img.project_id == null || ids.has(img.project_id)
    )
    projectList = projectList.filter((p) => ids.has(p.id))
  }

  return (
    <GalleryClient
      initialImages={filteredImages}
      projects={projectList}
    />
  )
}
