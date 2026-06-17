import { listUploadedImagesAdmin } from "@/lib/actions/uploaded-images"
import UploadedImagesClient from "@/components/admin/UploadedImagesClient"

export const dynamic = "force-dynamic"

export default async function AdminImagesPage() {
  const { images, error } = await listUploadedImagesAdmin()

  if (error) {
    return (
      <div className="text-destructive">
        Failed to load uploaded images: {error}
      </div>
    )
  }

  return <UploadedImagesClient initialImages={images} />
}
