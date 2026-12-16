import type { Metadata } from "next"
import { getSiteSettings } from "@/lib/db/queries"
import { DEFAULT_SITE_LOGO, resolveSiteAssetUrl } from "@/lib/site-brand"

export const metadata: Metadata = {
  title: "Our Website Is Under Development",
  description:
    "We are currently developing our new website to better showcase our research, team, and scientific activities.",
  robots: { index: false, follow: false },
}

export default async function ComingSoonPage() {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const logoUrl = resolveSiteAssetUrl(settings.site_logo_url, DEFAULT_SITE_LOGO)

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6 py-16 sm:px-10"
      style={{ fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif" }}
    >
      <div className="w-full max-w-xl text-center">
        <img
          src={logoUrl}
          alt="GurLab logo"
          className="mx-auto h-24 w-24 object-contain sm:h-28 sm:w-28"
        />
        <p className="mt-6 text-sm font-medium text-foreground">Plant Pathology Lab</p>
        <p className="mt-1 text-sm text-foreground">Shamir Research Institute</p>
        <h1
          className="mt-10 text-3xl font-bold leading-tight text-foreground sm:text-4xl"
          style={{ fontFamily: "var(--font-serif), ui-serif, Georgia, serif" }}
        >
          Our Website Is Under Development
        </h1>
        <p className="mt-6 text-base leading-7 text-foreground sm:text-lg">
          We are currently developing our new website to better showcase our research, team, and scientific activities.
        </p>
        <p className="mt-6 text-base leading-7 text-foreground sm:text-lg">
          For inquiries and further information, please contact Dr. Lior Gur.
        </p>
        <p className="mt-8 text-base text-foreground">
          <a
            href="mailto:liorgur@gri.org.il"
            className="text-foreground underline underline-offset-4"
          >
            liorgur@gri.org.il
          </a>
        </p>
        <img
          src="/Shamir.png"
          alt="Shamir Research Institute"
          className="mx-auto mt-12 h-12 w-auto object-contain"
        />
      </div>
    </div>
  )
}
