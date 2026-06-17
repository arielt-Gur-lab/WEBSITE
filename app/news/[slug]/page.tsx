import Link from "next/link"
import { notFound } from "next/navigation"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import ShareButtons from "@/components/shared/ShareButtons"
import AdminEditShortcut from "@/components/admin/AdminEditShortcut"
import { getNewsItemBySlug } from "@/lib/db/queries"
import { Calendar, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const news = await getNewsItemBySlug(slug)
  if (!news) return { title: "News" }
  return {
    title: `${news.title} | News`,
    description: news.summary || undefined,
  }
}

export default async function NewsItemPage({ params }: PageProps) {
  const { slug } = await params
  const news = await getNewsItemBySlug(slug)
  if (!news) notFound()

  const publishedAt = news.published_at ?? (news as any).published_date
  const dateFormatted = new Date(publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <>
      <ContentSection className="border-b bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" size="sm" asChild className="mb-8 -ml-2">
            <Link href="/news" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to News
            </Link>
          </Button>

          <div className="flex flex-col md:flex-row gap-8 md:gap-12">
            {/* Left panel: date */}
            <aside className="md:w-32 flex-shrink-0">
              <time
                dateTime={publishedAt}
                className="flex items-center gap-2 text-sm text-muted-foreground sticky top-24"
              >
                <Calendar className="h-4 w-4 flex-shrink-0" aria-hidden />
                <span>{dateFormatted}</span>
              </time>
            </aside>

            {/* Main: title, summary, full text */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                  {news.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminEditShortcut href={`/admin/news/${news.id}/edit`} label="Edit news" />
                  <ShareButtons title={news.title} url={`${BASE_URL}/news/${slug}`} />
                </div>
              </div>
              {news.summary && (
                <div className="text-lg text-muted-foreground mb-6">
                  <MarkdownContent>{news.summary}</MarkdownContent>
                </div>
              )}
              <div className="prose prose-lg dark:prose-invert max-w-none">
                {news.content ? (
                  <MarkdownContent className="text-foreground">{news.content}</MarkdownContent>
                ) : news.summary ? (
                  <MarkdownContent className="text-muted-foreground">{news.summary}</MarkdownContent>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </ContentSection>

      {/* Image at bottom center */}
      <ContentSection>
        <div className="w-full max-w-4xl mx-auto text-center space-y-2">
          {news.image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={news.image_url}
              alt={news.title}
              className="max-w-full h-auto rounded-xl mx-auto block"
              referrerPolicy="no-referrer"
              style={
                (news as { image_display_width?: number | null }).image_display_width != null &&
                (news as { image_display_height?: number | null }).image_display_height != null
                  ? {
                      width: (news as { image_display_width: number }).image_display_width,
                      height: (news as { image_display_height: number }).image_display_height,
                      objectFit: "contain",
                    }
                  : undefined
              }
            />
          ) : (
            <p className="text-sm text-muted-foreground py-8">No image is available for this news item.</p>
          )}
        </div>
      </ContentSection>
    </>
  )
}
