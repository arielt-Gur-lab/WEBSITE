import CapabilitiesClient from "@/components/capabilities/CapabilitiesClient"
import { getAllCapabilities } from "@/lib/db/queries"

export const dynamic = 'force-dynamic'

export default async function AdminCapabilitiesPage() {
  const capabilities = await getAllCapabilities()
  return <CapabilitiesClient initialCapabilities={capabilities} />
}
