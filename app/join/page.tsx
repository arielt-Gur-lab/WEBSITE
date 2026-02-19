import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { getSiteSettings } from "@/lib/db/queries"

export const revalidate = 3600

const DEFAULT_JOIN_CONTENT = `## Why Join Our Lab?

Our lab offers a collaborative, interdisciplinary environment where researchers work on cutting-edge problems in plant pathology. We combine molecular biology, microbiology, and computational approaches to address real-world agricultural challenges.

We are committed to mentoring the next generation of plant pathologists and supporting career development through publications, conference presentations, and networking opportunities.

## Current Openings

### PhD Student Position

We are seeking a motivated PhD student to work on molecular diagnostics of soil-borne pathogens. The project involves developing multiplex PCR assays and metagenomic approaches for pathogen community analysis.

**Requirements:** MSc in Plant Pathology, Microbiology, Molecular Biology, or related field
**Start date:** Fall 2026

### Postdoctoral Researcher

Postdoctoral position available for research on biological control mechanisms. The successful candidate will investigate Trichoderma-plant-pathogen interactions using molecular and biochemical approaches.

**Requirements:** PhD in relevant field, experience with fungal genetics or biocontrol
**Start date:** Flexible

## How to Apply

Interested candidates should send a CV, cover letter describing research interests, and contact information for two references to the email below.

We welcome inquiries from prospective students and postdocs at any time. Even if no positions are currently advertised, feel free to reach out to discuss potential opportunities.`

const DEFAULT_EMAIL = "liorgur@gri.org.il"

export default async function JoinPage() {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const joinContent = settings?.join_page_content || DEFAULT_JOIN_CONTENT
  const contactEmail = settings?.contact_email || DEFAULT_EMAIL

  return (
    <>
      <PageHeader
        title="Join Our Team"
        description="Opportunities to work at the forefront of plant pathology research."
      />

      <ContentSection>
        <div className="max-w-3xl space-y-8">
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <MarkdownContent>{joinContent}</MarkdownContent>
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
