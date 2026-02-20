import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getNewsItems } from "@/lib/db/queries"
import { Calendar } from "lucide-react"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "News & Events | Plant Pathology Lab",
  description: "Latest updates from our lab and the plant pathology community.",
}

export default async function NewsPage() {
  const newsItems = await getNewsItems()

  // Check if news item is new (within last 7 days)
  const isNew = (publishedAt: string) => {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    return new Date(publishedAt) > sevenDaysAgo
  }

  return (
    <>
      <PageHeader
        title="News & Events"
        description="Latest updates from our lab and the plant pathology community."
      />
      <ContentSection>
        {newsItems.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No news items available yet.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {newsItems.map((news: any) => (
              <Card key={news.id} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-row">
                <Link
                  href={`/news/${encodeURIComponent(news.slug)}`}
                  className="contents"
                >
                  {/* Thumbnail on the left */}
                  {news.image_url && (
                    <div className="relative w-28 sm:w-36 flex-shrink-0 aspect-square bg-muted">
                      <Image 
                        src={news.image_url} 
                        alt={news.title}
                        fill
                        className="object-cover"
                        sizes="144px"
                        quality={100}
                        loading="lazy"
                      />
                      {isNew(news.published_at) && (
                        <Badge className="absolute top-2 right-2 bg-primary text-xs">
                          New
                        </Badge>
                      )}
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <CardDescription className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          <time dateTime={news.published_at}>
                            {new Date(news.published_at).toLocaleDateString('en-US', { 
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </time>
                        </CardDescription>
                        {!news.image_url && isNew(news.published_at) && (
                          <Badge variant="secondary" className="text-xs">
                            New
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg hover:text-primary transition-colors">{news.title}</CardTitle>
                    </CardHeader>
                    {(news.summary || news.content) && (
                      <CardContent className="pt-0">
                        <div className="prose prose-sm max-w-none">
                          {news.summary && (
                            <p className="text-muted-foreground text-sm line-clamp-3">
                              {news.summary}
                            </p>
                          )}
                          {news.content && !news.summary && (
                            <p className="text-muted-foreground text-sm line-clamp-3">
                              {news.content}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    )}
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </ContentSection>
    </>
  )
}
