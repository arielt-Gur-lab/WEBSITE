import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getAdminAuth } from "@/lib/auth/admin-roles"
import { processUploadFormData } from "@/lib/storage/image-upload-core"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const auth = await getAdminAuth()
    if (!auth) {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return NextResponse.json({ error: "Invalid upload payload" }, { status: 400 })
    }

    const { results, error } = await processUploadFormData(
      supabase,
      user.id,
      formData
    )

    if (error) {
      return NextResponse.json({ results, error }, { status: 400 })
    }

    revalidatePath("/admin/images")

    const primary = results[0] ?? null
    return NextResponse.json({
      results,
      error: null,
      id: primary?.id ?? null,
      url: primary?.url ?? null,
      displayName: primary?.displayName ?? null,
    })
  } catch (err) {
    console.error("[upload] Unexpected error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    )
  }
}
