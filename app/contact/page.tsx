import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { getSiteSettings } from "@/lib/db/queries"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Contact | Plant Pathology Lab",
  description:
    "Get in touch with our lab for collaborations, inquiries, or general information.",
}

const DEFAULT_EMAIL = "liorgur@gri.org.il"

export default async function ContactPage() {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const contactEmail = settings?.contact_email || DEFAULT_EMAIL

  return (
    <>
      <PageHeader
        title="Contact Us"
        description="Get in touch with our lab for collaborations, inquiries, or general information."
      />
      <ContentSection>
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="font-serif text-2xl font-bold mb-6">Contact Information</h2>
            
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Lab Address</CardTitle>
              </CardHeader>
              <CardContent>
                <address className="not-italic text-muted-foreground space-y-1">
                  <p>Plant Pathology Lab</p>
                  <p>Shamir Research Institute</p>
                  <p>Katzrin, 1290000</p>
                  <p>Golan heights, Israel</p>
                </address>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Email</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  General inquiries:{" "}
                  <a 
                    href={`mailto:${contactEmail}`}
                    className="text-primary hover:underline"
                  >
                    {contactEmail}
                  </a>
                </p>
                
              </CardContent>
            </Card>

            
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold mb-6">Send a Message</h2>
            <Card>
              <CardContent className="pt-6">
                <form className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Your name" />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="your.email@example.com" />
                  </div>
                  
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" />
                  </div>
                  
                  <div>
                    <Label htmlFor="message">Message</Label>
                    <textarea
                      id="message"
                      rows={6}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Your message..."
                    />
                  </div>
                  
                  <Button type="submit" className="w-full">
                    Send Message
                  </Button>
                  
                  <p className="text-xs text-muted-foreground">
                    Note: Still need to connect to an email service.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </ContentSection>
    </>
  )
}
