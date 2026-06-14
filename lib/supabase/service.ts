import { createClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/types/database"

/** Server-only Supabase client with service role (bypasses RLS). Returns null if not configured. */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || key === "your-service-role-key") return null
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
