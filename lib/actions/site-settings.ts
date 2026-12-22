"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { logAdminAction } from "./admin-log"
import { getAdminAuth, canManageSiteSettings } from "@/lib/auth/admin-roles"
import { DEFAULT_SITE_ICON, DEFAULT_SITE_LOGO, resolveSiteAssetUrl } from "@/lib/site-brand"

export type SiteSettingKey =
  | "contact_email"
  | "hero_title"
  | "hero_description"
  | "hero_button_1_label"
  | "hero_button_1_href"
  | "hero_button_2_label"
  | "hero_button_2_href"
  | "join_page_content"
  | "join_why"
  | "join_openings"
  | "join_openings_enabled"
  | "join_before_apply"
  | "announcement_enabled"
  | "announcement_text"
  | "navbar_leaf_separator_enabled"
  | "home_recent_publications_count"
  | "color_palette"
  | "network_theme_border_color"
  | "network_project_border_color"
  | "site_logo_url"
  | "site_icon_url"

export async function updateSiteSetting(key: SiteSettingKey, value: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const auth = await getAdminAuth()
  if (!canManageSiteSettings(auth)) {
    return { error: "Forbidden" }
  }

  const storedValue =
    key === "site_logo_url"
      ? resolveSiteAssetUrl(value, DEFAULT_SITE_LOGO)
      : key === "site_icon_url"
        ? resolveSiteAssetUrl(value, DEFAULT_SITE_ICON)
        : value

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("site_settings")
    .upsert({ key, value: storedValue, updated_at: new Date().toISOString() }, { onConflict: "key" })

  if (error) {
    return { error: error.message }
  }

  await logAdminAction({
    action: "update",
    entity_type: "site_setting",
    entity_label: key,
    user,
  })

  revalidatePath("/", "layout")
  revalidatePath("/coming-soon")
  return {}
}
