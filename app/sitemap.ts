import type { MetadataRoute } from "next"
import { getProjects, getNewsItems, getCapabilities, getPeople } from "@/lib/db/queries"
import { getProfilePath } from "@/lib/constants/people"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://plantpathology.gri.org.il"

const staticRoutes: MetadataRoute.Sitemap = [
  { url: BASE_URL, changeFrequency: "weekly", priority: 1 },
  { url: `${BASE_URL}/projects`, changeFrequency: "weekly", priority: 0.9 },
  { url: `${BASE_URL}/people`, changeFrequency: "monthly", priority: 0.9 },
  { url: `${BASE_URL}/collaborators`, changeFrequency: "monthly", priority: 0.8 },
  { url: `${BASE_URL}/search`, changeFrequency: "monthly", priority: 0.7 },
  { url: `${BASE_URL}/publications`, changeFrequency: "weekly", priority: 0.9 },
  { url: `${BASE_URL}/capabilities`, changeFrequency: "monthly", priority: 0.8 },
  { url: `${BASE_URL}/join`, changeFrequency: "monthly", priority: 0.8 },
  { url: `${BASE_URL}/news`, changeFrequency: "weekly", priority: 0.8 },
  { url: `${BASE_URL}/gallery`, changeFrequency: "monthly", priority: 0.7 },
  { url: `${BASE_URL}/contact`, changeFrequency: "yearly", priority: 0.7 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, newsItems, capabilities, people] = await Promise.all([
    getProjects().catch(() => []),
    getNewsItems().catch(() => []),
    getCapabilities().catch(() => []),
    getPeople().catch(() => []),
  ])

  const projectUrls: MetadataRoute.Sitemap = (projects as { slug?: string }[])
    .filter((p) => p?.slug)
    .map((p) => ({
      url: `${BASE_URL}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))

  const newsUrls: MetadataRoute.Sitemap = (newsItems as { slug?: string }[])
    .filter((n) => n?.slug)
    .map((n) => ({
      url: `${BASE_URL}/news/${n.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))

  const capabilityUrls: MetadataRoute.Sitemap = (capabilities as { slug?: string }[])
    .filter((c) => c?.slug)
    .map((c) => ({
      url: `${BASE_URL}/capabilities/${c.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))

  const profileUrls: MetadataRoute.Sitemap = (people as {
    slug?: string
    entity_type?: string
    organization_kind?: string | null
  }[])
    .filter((p) => p?.slug)
    .map((p) => ({
      url: `${BASE_URL}${getProfilePath({
        slug: p.slug!,
        entity_type: (p.entity_type ?? "person") as "person" | "organization",
        organization_kind: (p.organization_kind ?? null) as "university" | "institution" | null,
      })}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))

  return [...staticRoutes, ...projectUrls, ...newsUrls, ...capabilityUrls, ...profileUrls]
}
