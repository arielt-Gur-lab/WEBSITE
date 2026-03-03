import { createClient } from "@/lib/supabase/server"
import CapabilitiesClient from "@/components/capabilities/CapabilitiesClient"

export const dynamic = 'force-dynamic'

export default async function AdminCapabilitiesPage() {
  const supabase = await createClient()
  
  // Fetch all capabilities
  const { data: capabilities } = await supabase
    .from('capabilities')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true })

  return <CapabilitiesClient initialCapabilities={capabilities || []} />
}
