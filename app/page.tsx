import type { Metadata } from "next"
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import ContentSection from "@/components/shared/ContentSection";
import { getThemes, getPublications, getNewsItems, getSiteSettings } from "@/lib/db/queries";
import HeroSection from "@/components/home/HeroSection";
import LeafSeparator from "@/components/shared/LeafSeparator";
import ThemeIconBar from "@/components/shared/ThemeIconBar";
import RecentPublicationsSection from "@/components/home/RecentPublicationsSection";

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Plant Pathology Lab - Shamir Research Institute",
  description:
    "Research in plant pathology, molecular diagnostics, biological control, and disease epidemiology",
}

export default async function HomePage() {
  const [themes, publications, newsItems, siteSettings] = await Promise.all([
    getThemes(),
    getPublications(),
    getNewsItems(),
    getSiteSettings().catch(() => ({})) as Promise<Record<string, string>>,
  ]);

  const count = Math.min(20, Math.max(1, parseInt(siteSettings?.home_recent_publications_count || "5", 10) || 5));
  const recentPublications = publications.slice(0, count);
  const latestNews = newsItems.slice(0, 2);

  return (
    <>
      <HeroSection
        heroTitle={siteSettings?.hero_title}
        heroDescription={siteSettings?.hero_description}
        heroButton1Label={siteSettings?.hero_button_1_label}
        heroButton1Href={siteSettings?.hero_button_1_href}
        heroButton2Label={siteSettings?.hero_button_2_label}
        heroButton2Href={siteSettings?.hero_button_2_href}
      />

      <div>
        <ContentSection>
          <h2 className="font-serif text-3xl font-bold mb-2 text-center">Research Areas</h2>
          <p className="text-muted-foreground mb-4 text-center">Exploring innovative solutions to plant health challenges</p>
          <div className="mt-12 pt-8 min-h-[200px]">
            <ThemeIconBar themes={themes} />
          </div>
        </ContentSection>

        {/* Leaf separator between sections */}
        <LeafSeparator />

        <ContentSection
          className="bg-gradient-to-b from-background to-muted/20 overflow-x-clip"
          innerClassName="max-w-[1380px]"
        >
          <RecentPublicationsSection
            publications={recentPublications.map((p) => ({
              id: p.id,
              title: p.title,
              authors: p.authors,
              abstract: p.abstract,
              year: p.year,
            }))}
          />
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
