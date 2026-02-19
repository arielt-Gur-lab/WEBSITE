import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import ContentSection from "@/components/shared/ContentSection";
import { getThemes, getPublications, getNewsItems, getSiteSettings } from "@/lib/db/queries";
import HeroSection from "@/components/home/HeroSection";
import LeafSeparator from "@/components/shared/LeafSeparator";
import ThemeIconBar from "@/components/shared/ThemeIconBar";
import RecentPublicationCard from "@/components/home/RecentPublicationCard";

export const revalidate = 3600;

export default async function HomePage() {
  const [themes, publications, newsItems, siteSettings] = await Promise.all([
    getThemes(),
    getPublications(),
    getNewsItems(),
    getSiteSettings().catch(() => ({})) as Promise<Record<string, string>>,
  ]);

  const recentPublications = publications.slice(0, 5);
  const latestNews = newsItems.slice(0, 2);

  return (
    <>
      <HeroSection
        heroTitle={siteSettings?.hero_title}
        heroDescription={siteSettings?.hero_description}
      />

      <div>
        <ContentSection>
          <h2 className="font-serif text-3xl font-bold mb-2 text-center">Research Themes</h2>
          <p className="text-muted-foreground mb-12 text-center">Exploring innovative solutions to plant health challenges</p>
          <ThemeIconBar themes={themes} />
        </ContentSection>

        {/* Leaf separator between sections */}
        <LeafSeparator />

        <ContentSection className="bg-gradient-to-b from-background to-muted/20">
          <div className="flex justify-between items-center mb-8 -ml-2 md:-ml-4">
            <div>
              <h2 className="font-serif text-3xl font-bold mb-2">Recent Publications</h2>
              <p className="text-muted-foreground">Latest research findings and discoveries</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/publications">View All</Link>
            </Button>
          </div>
          {recentPublications.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No publications available yet.
            </p>
          ) : (
            <div className="relative">
              {/* Vertical timeline line */}
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full opacity-30" style={{background: 'linear-gradient(to bottom, hsl(var(--primary)), #9b9443, #7a7635)'}}></div>
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full animate-pulse" style={{background: 'linear-gradient(to bottom, hsl(var(--primary) / 0.5), #9b9443aa, #7a7635aa)'}}></div>

              <div className="pl-6 space-y-0">
                {recentPublications.map((pub) => (
                  <div key={pub.id} className="relative flex items-center gap-3 py-4">
                    {/* Dot centered on the timeline line (line is 4px at left 0, so center at 2px) */}
                    <div className="absolute top-1/2 -translate-y-1/2 w-0 z-10" style={{ left: "2px" }}>
                      <div className="w-5 h-5 rounded-full border-4 border-background shadow-lg -translate-x-1/2" style={{background: 'linear-gradient(to bottom right, hsl(var(--primary)), #9b9443)'}}></div>
                    </div>
                    {/* Year */}
                    <div className="pl-6 flex-shrink-0">
                      <span className="text-xs font-bold text-primary whitespace-nowrap px-2 py-0.5 rounded-md bg-primary/15 border border-primary/30">
                        {pub.year}
                      </span>
                    </div>
                    {/* Title box: title + authors; hover expands to show abstract if available */}
                    <RecentPublicationCard
                      title={pub.title}
                      authors={pub.authors}
                      abstract={pub.abstract}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </ContentSection>

        {/* Leaf separator between sections */}
        <LeafSeparator />

        <ContentSection>
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="font-serif text-3xl font-bold mb-2">Latest News</h2>
              <p className="text-muted-foreground">Updates from our lab community</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/news">All News</Link>
            </Button>
          </div>
          {latestNews.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No news items available yet.
            </p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {latestNews.map((news) => (
                <Link
                  key={news.id}
                  href={`/news/${encodeURIComponent(news.slug)}`}
                  className="group flex overflow-hidden rounded-xl border border-border bg-card hover:shadow-lg transition-all duration-300"
                >
                  {news.image_url && (
                    <div className="relative w-28 sm:w-32 flex-shrink-0 aspect-square bg-muted">
                      <Image 
                        src={news.image_url} 
                        alt={news.title}
                        fill
                        className="object-cover"
                        sizes="128px"
                        quality={100}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 p-4 flex flex-col justify-center">
                    <time dateTime={news.published_at} className="text-xs text-muted-foreground block mb-1">
                      {new Date(news.published_at).toLocaleDateString('en-US', { 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </time>
                    <h3 className="font-bold line-clamp-2 text-foreground mb-1 group-hover:text-primary">{news.title}</h3>
                    {news.summary && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{news.summary}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </ContentSection>
      </div>
    </>
  );
}
