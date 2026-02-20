import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { getCapabilities } from "@/lib/db/queries"
import CapabilitiesGridClient from "@/components/capabilities/CapabilitiesGridClient"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Capabilities | Plant Pathology Lab",
  description:
    "State-of-the-art techniques and equipment for plant pathology research.",
}

export default async function CapabilitiesPage() {
  const capabilities = await getCapabilities()

  return (
    <>
      <PageHeader
        title="Capabilities"
        description="State-of-the-art techniques and equipment for plant pathology research."
      />
      <ContentSection>
        <CapabilitiesGridClient capabilities={capabilities} />
      </ContentSection>
    </>
  )
}
