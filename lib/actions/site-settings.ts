"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export type SiteSettingKey =
  | "contact_email"
  | "hero_title"
  | "hero_description"
  | "join_page_content"
  | "join_why"
  | "join_openings"
  | "join_before_apply"

export async function updateSiteSetting(key: SiteSettingKey, value: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/admin")
  revalidatePath("/")
  revalidatePath("/join")
  revalidatePath("/contact")
  return {}
}
