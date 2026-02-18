import { createClient } from "@/lib/supabase/server"
import GalleryClient from "@/components/gallery/GalleryClient"

export const dynamic = 'force-dynamic'

export default async function AdminGalleryPage() {
  const supabase = await createClient()
  
  // Fetch all gallery images
  const { data: images } = await supabase
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })
    .order('taken_date', { ascending: false })

  return <GalleryClient initialImages={images || []} />
}
