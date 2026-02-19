import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import DnaSeparator from "@/components/shared/DnaSeparator"
import { getSiteSettings } from "@/lib/db/queries"

export const revalidate = 3600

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
        <div className="max-w-3xl space-y-8">
          <div>
            <h2 className="font-serif text-2xl font-bold mb-4">Why Join Our Lab?</h2>
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent>{joinWhy}</MarkdownContent>
            </div>
          </div>

          <DnaSeparator />

          <div>
            <h2 className="font-serif text-2xl font-bold mb-6">Current Openings</h2>
            <div className="space-y-4">
              {openings.map((op, i) => (
                <Card key={i}>
                  <CardHeader>
                    <CardTitle>{op.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="prose dark:prose-invert max-w-none">
                      <MarkdownContent>{op.text}</MarkdownContent>
                    </div>
                    <div className="space-y-2 text-sm">
                      {op.requirements && (
                        <p>
                          <strong>Requirements:</strong> {op.requirements}
                        </p>
                      )}
                      {op.startDate && (
                        <p>
                          <strong>Start date:</strong> {op.startDate}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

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
              <a href={`mailto:${contactEmail}`}>Contact Us</a>
            </Button>
          </div>
        </div>
      </ContentSection>
    </>
  )
}
