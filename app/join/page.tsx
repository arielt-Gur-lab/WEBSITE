import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { Button } from "@/components/ui/button"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import DnaColumnSeparator from "@/components/shared/DnaColumnSeparator"
import DnaSeparator from "@/components/shared/DnaSeparator"
import OpeningCards from "@/components/join/OpeningCards"
import { getSiteSettings } from "@/lib/db/queries"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Join Us | Plant Pathology Lab",
  description:
    "Join our lab for collaborative research in plant pathology. PhD and postdoc positions available.",
}

const DEFAULT_JOIN_WHY = `Our lab offers a collaborative, interdisciplinary environment where researchers work on cutting-edge problems in plant pathology. We combine molecular biology, microbiology, and computational approaches to address real-world agricultural challenges.

We are committed to mentoring the next generation of plant pathologists and supporting career development through publications, conference presentations, and networking opportunities.`

const DEFAULT_OPENINGS = [
  {
    title: "PhD Student Position",
    text: "We are seeking a motivated PhD student to work on molecular diagnostics of soil-borne pathogens. The project involves developing multiplex PCR assays and metagenomic approaches for pathogen community analysis.",
    requirements: "MSc in Plant Pathology, Microbiology, Molecular Biology, or related field",
    startDate: "Fall 2026",
  },
  {
    title: "Postdoctoral Researcher",
    text: "Postdoctoral position available for research on biological control mechanisms. The successful candidate will investigate Trichoderma-plant-pathogen interactions using molecular and biochemical approaches.",
    requirements: "PhD in relevant field, experience with fungal genetics or biocontrol",
    startDate: "Flexible",
  },
]

const DEFAULT_BEFORE_APPLY = `Interested candidates should send a CV, cover letter describing research interests, and contact information for two references.

We welcome inquiries from prospective students and postdocs at any time. Even if no positions are currently advertised, feel free to reach out to discuss potential opportunities.`

const DEFAULT_EMAIL = "liorgur@gri.org.il"

export default async function JoinPage() {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const joinWhy = settings?.join_why || DEFAULT_JOIN_WHY
  const joinBeforeApply = settings?.join_before_apply || DEFAULT_BEFORE_APPLY
  const contactEmail = settings?.contact_email || DEFAULT_EMAIL
  const joinOpeningsEnabled = settings?.join_openings_enabled !== "false"

  let openings: { title: string; text: string; requirements: string; startDate: string }[] =
    DEFAULT_OPENINGS
  try {
    const parsed = JSON.parse(settings?.join_openings || "[]")
    if (Array.isArray(parsed) && parsed.length > 0) {
      openings = parsed
    }
  } catch {
    // use defaults
  }

  return (
    <>
      <PageHeader
        title="Join Our Team"
        description="Opportunities to work at the forefront of plant pathology research."
      />

      <ContentSection>
        <div className="max-w-5xl space-y-10">
          {joinOpeningsEnabled ? (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8 items-start">
              <div>
                <h2 className="font-serif text-2xl font-bold mb-4">Why Join Our Lab?</h2>
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <MarkdownContent>{joinWhy}</MarkdownContent>
                </div>
              </div>

              <DnaColumnSeparator className="hidden lg:block" />
              <DnaSeparator className="lg:hidden my-6" />

              <div>
                <h2 className="font-serif text-2xl font-bold mb-4">Current Openings</h2>
                <OpeningCards openings={openings} />
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-serif text-2xl font-bold mb-4">Why Join Our Lab?</h2>
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <MarkdownContent>{joinWhy}</MarkdownContent>
              </div>
            </div>
          )}

          <div className="prose prose-lg dark:prose-invert max-w-none">
            <MarkdownContent>{joinBeforeApply}</MarkdownContent>
          </div>

          <div className="bg-muted/50 p-6 rounded-lg">
            <h3 className="font-semibold mb-2">Apply or Inquire</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Send your CV, cover letter, and references to:
            </p>
            <p className="font-medium mb-4">
              <a href={`mailto:${contactEmail}`} className="text-primary hover:underline">
                {contactEmail}
              </a>
            </p>
            <Button asChild>
              <a href="/contact">Contact Us</a>
            </Button>
          </div>
        </div>
      </ContentSection>
    </>
  )
}
