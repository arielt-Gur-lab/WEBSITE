import { NextResponse } from "next/server"
import { readdir } from "fs/promises"
import path from "path"
import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/service"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { listAllUploadedImageItems } from "@/lib/storage/uploads"

const PUBLIC_IMAGE_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]

export type ImageLibraryItem = {
  url: string
  label: string
  source: "public" | "upload"
}

async function listPublicImageItems(): Promise<ImageLibraryItem[]> {
  try {
    const publicDir = path.join(process.cwd(), "public")
    const entries = await readdir(publicDir, { withFileTypes: true })
    return entries
      .filter(
        (e) =>
          e.isFile() &&
          PUBLIC_IMAGE_EXT.includes(path.extname(e.name).toLowerCase())
      )
      .map((e) => ({
        url: `/${e.name}`,
        label: e.name,
        source: "public" as const,
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  } catch (err) {
    console.error("image-library public:", err)
    return []
  }
}

export async function GET() {
  const auth = await getAdminAuth()
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = await createClient()
  const serviceClient = createServiceClient()
  const storageClient = serviceClient ?? supabase

  const [publicItems, uploadRows] = await Promise.all([
    listPublicImageItems(),
    listAllUploadedImageItems(supabase, storageClient),
  ])

  const uploads: ImageLibraryItem[] = uploadRows.map((row) => ({
    url: row.url,
    label: row.label,
    source: "upload" as const,
  }))

  return NextResponse.json(
    { items: [...publicItems, ...uploads] },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  )
}
