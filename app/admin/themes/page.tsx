import { createClient } from "@/lib/supabase/server"
import ThemesClient from "@/components/themes/ThemesClient"

export const dynamic = 'force-dynamic'

export default async function AdminThemesPage() {
  const supabase = await createClient()
  
  // Fetch all themes
  const { data: themes } = await supabase
    .from('themes')
    .select('*')
    .order('order', { ascending: true })
    .order('name', { ascending: true })

  return <ThemesClient initialThemes={themes || []} />
}
