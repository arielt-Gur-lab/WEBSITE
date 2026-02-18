import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export const revalidate = 3600

export default function JoinPage() {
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
            <p className="text-muted-foreground mb-4">
              Our lab offers a collaborative, interdisciplinary environment where researchers 
              work on cutting-edge problems in plant pathology. We combine molecular biology, 
              microbiology, and computational approaches to address real-world agricultural challenges.
            </p>
            <p className="text-muted-foreground">
              We are committed to mentoring the next generation of plant pathologists and 
              supporting career development through publications, conference presentations, 
              and networking opportunities.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold mb-4">Current Openings</h2>
            
            <Card className="mb-4">
              <CardHeader>
                <CardTitle>PhD Student Position</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  We are seeking a motivated PhD student to work on molecular diagnostics 
                  of soil-borne pathogens. The project involves developing multiplex PCR assays 
                  and metagenomic approaches for pathogen community analysis.
                </p>
                <div className="space-y-2 text-sm">
                  <p><strong>Requirements:</strong> MSc in Plant Pathology, Microbiology, 
                  Molecular Biology, or related field</p>
                  <p><strong>Start date:</strong> Fall 2026</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Postdoctoral Researcher</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Postdoctoral position available for research on biological control mechanisms. 
                  The successful candidate will investigate Trichoderma-plant-pathogen interactions 
                  using molecular and biochemical approaches.
                </p>
                <div className="space-y-2 text-sm">
                  <p><strong>Requirements:</strong> PhD in relevant field, 
                  experience with fungal genetics or biocontrol</p>
                  <p><strong>Start date:</strong> Flexible</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold mb-4">How to Apply</h2>
            <p className="text-muted-foreground mb-4">
              Interested candidates should send a CV, cover letter describing research interests, 
              and contact information for two references to:
            </p>
            <p className="font-medium mb-6">
              <a href="mailto:liorgur@gri.org.il" className="text-primary hover:underline">
              liorgur@gri.org.il
              </a>
            </p>
            
            <div className="bg-muted/50 p-6 rounded-lg">
              <h3 className="font-semibold mb-2">General Inquiries</h3>
              <p className="text-sm text-muted-foreground mb-4">
                We welcome inquiries from prospective students and postdocs at any time. 
                Even if no positions are currently advertised, feel free to reach out to 
                discuss potential opportunities.
              </p>
              <Button>
                <a href="mailto:liorgur@gri.org.il">Contact Us</a>
              </Button>
            </div>
          </div>
        </div>
      </ContentSection>
    </>
  )
}
