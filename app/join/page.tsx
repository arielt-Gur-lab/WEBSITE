import type { Metadata } from "next"
import ContentSection from "@/components/shared/ContentSection"
import { Button } from "@/components/ui/button"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import OpeningCards from "@/components/join/OpeningCards"
import { getSiteSettings } from "@/lib/db/queries"
import { DEFAULT_SITE_LOGO, resolveSiteAssetUrl } from "@/lib/site-brand"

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

/** Keep the lab logo in the page header, even if older Join copy still embeds it. */
function withoutEmbeddedLogo(content: string) {
  return content
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/!\[[^\]]*]\([^)]+\)/g, "")
    .trim()
}

export default async function JoinPage() {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const joinWhy = withoutEmbeddedLogo(settings?.join_why || DEFAULT_JOIN_WHY)
  const joinBeforeApply = settings?.join_before_apply || DEFAULT_BEFORE_APPLY
  const contactEmail = settings?.contact_email || DEFAULT_EMAIL
  const joinOpeningsEnabled = settings?.join_openings_enabled !== "false"
  const logoUrl = resolveSiteAssetUrl(settings?.site_logo_url, DEFAULT_SITE_LOGO)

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
      <div className="border-b bg-muted/50 py-10 md:py-12">
        <div className="container mx-auto flex items-center gap-4 px-4 sm:gap-5">
          <img
            src={logoUrl}
            alt="Plant Pathology Lab Logo"
            className="h-16 w-16 shrink-0 object-contain sm:h-24 sm:w-24"
          />
          <div>
            <h1 className="font-serif text-4xl font-bold md:text-5xl">Join Our Team</h1>
            <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
              Opportunities to work at the forefront of plant pathology research.
            </p>
          </div>
        </div>
      </div>

      <ContentSection>
        <div className="mx-auto max-w-5xl space-y-8">
          {joinOpeningsEnabled ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
              <section className="rounded-lg border bg-card p-6 shadow-sm">
                <h2 className="font-serif text-2xl font-bold mb-4">Why Join Our Lab?</h2>
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <MarkdownContent>{joinWhy}</MarkdownContent>
                </div>
              </section>

              <section className="rounded-lg border bg-card p-6 shadow-sm">
                <h2 className="font-serif text-2xl font-bold mb-4">Current Openings</h2>
                <OpeningCards openings={openings} />
              </section>
            </div>
          ) : (
            <section className="rounded-lg border bg-card p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold mb-4">Why Join Our Lab?</h2>
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <MarkdownContent>{joinWhy}</MarkdownContent>
              </div>
            </section>
          )}

          <section className="rounded-lg border bg-muted/40 p-6">
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent>{joinBeforeApply}</MarkdownContent>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold">Apply or Inquire</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Send your CV, cover letter, and references to:
                </p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-1 inline-block font-medium text-primary hover:underline"
                >
                  {contactEmail}
                </a>
              </div>
              <Button asChild>
                <a href="/contact">Contact Us</a>
              </Button>
            </div>
          </section>
        </div>
      </ContentSection>
    </>
  )
}
