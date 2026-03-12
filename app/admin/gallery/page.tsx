import { createClient } from "@/lib/supabase/server"
import GalleryClient from "@/components/gallery/GalleryClient"

export const dynamic = 'force-dynamic'

export default async function AdminGalleryPage() {
  const supabase = await createClient()

  const [{ data: images }, { data: projects }] = await Promise.all([
    supabase
      .from('gallery_images')
      .select('*')
      .order('display_order', { ascending: true })
      .order('taken_date', { ascending: false }),
    supabase.from('projects').select('id, slug, title').order('title', { ascending: true }),
  ])

  return (
    <GalleryClient
      initialImages={images || []}
      projects={(projects || []) as { id: string; slug: string; title: string }[]}
    />
  )
}
