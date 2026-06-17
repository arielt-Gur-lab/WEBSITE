import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import ShareButtons from "@/components/shared/ShareButtons"
import AdminEditShortcut from "@/components/admin/AdminEditShortcut"
import { getCapabilityBySlug } from "@/lib/db/queries"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const capability = await getCapabilityBySlug(slug)
  if (!capability) return { title: "Capabilities" }
  const description =
    capability.intro_text?.replace(/\s+/g, " ").slice(0, 160) ||
    capability.description?.replace(/\s+/g, " ").slice(0, 160) ||
    undefined
  return {
    title: `${capability.name} | Capabilities`,
    description,
  }
}

export default async function CapabilityPage({ params }: PageProps) {
  const { slug } = await params
  const capability = await getCapabilityBySlug(slug)
  if (!capability) notFound()

  const hasCta =
    capability.cta_heading ||
    capability.cta_text ||
    (capability.cta_button_label && capability.cta_button_url)

  return (
    <>
      <ContentSection className="border-b bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" size="sm" asChild className="mb-8 -ml-2">
            <Link
              href="/capabilities"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to Capabilities
            </Link>
          </Button>

          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
              {capability.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <AdminEditShortcut href="/admin/capabilities" label="Edit capability" />
              <ShareButtons
                title={capability.name}
                url={`${BASE_URL}/capabilities/${slug}`}
              />
            </div>
          </div>

          {capability.intro_text && (
            <div className="text-lg text-muted-foreground mb-6">
              <MarkdownContent>{capability.intro_text}</MarkdownContent>
            </div>
          )}

          {capability.image_url && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8 shadow-md">
              <Image
                src={capability.image_url}
                alt={capability.name}
                fill
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
                priority
              />
            </div>
          )}

          {capability.content && (
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent className="text-foreground">
                {capability.content}
              </MarkdownContent>
            </div>
          )}

          {!capability.content && capability.description && (
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent className="text-foreground">
                {capability.description}
              </MarkdownContent>
            </div>
          )}
        </div>
      </ContentSection>

      {hasCta && (
        <ContentSection>
          <div className="max-w-4xl mx-auto rounded-xl border bg-card p-8">
            {capability.cta_heading && (
              <h2 className="text-xl font-semibold mb-3 text-foreground">
                {capability.cta_heading}
              </h2>
            )}
            {capability.cta_text && (
              <p className="text-muted-foreground mb-6">{capability.cta_text}</p>
            )}
            {capability.cta_button_label && capability.cta_button_url && (
              <Button asChild>
                <Link
                  href={capability.cta_button_url}
                  target={
                    capability.cta_button_url.startsWith("mailto:") ||
                    capability.cta_button_url.startsWith("http")
                      ? "_blank"
                      : undefined
                  }
                  rel={
                    capability.cta_button_url.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                >
                  {capability.cta_button_label}
                </Link>
              </Button>
            )}
          </div>
        </ContentSection>
      )}
    </>
  )
}
