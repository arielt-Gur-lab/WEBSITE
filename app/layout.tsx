import type { Metadata } from "next"
import { headers } from "next/headers"
import localFont from "next/font/local"
import "./globals.css"
import Header from "@/components/layout/Header"
import HomeReturnTracker from "@/components/layout/HomeReturnTracker"
import ScrollToTop from "@/components/shared/ScrollToTop"
import AnnouncementBanner from "@/components/layout/AnnouncementBanner"
import Footer from "@/components/layout/Footer"
import { Toaster } from "@/components/ui/toaster"
import AccessibilityToolbar from "@/components/shared/AccessibilityToolbar"
import ColorPaletteProvider from "@/components/shared/ColorPaletteProvider"
import { getSiteSettings } from "@/lib/db/queries"
import { COMING_SOON_HEADER } from "@/lib/coming-soon"
import { DEFAULT_SITE_ICON, DEFAULT_SITE_LOGO, resolveSiteAssetUrl } from "@/lib/site-brand"

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
})
const merriweather = localFont({
  src: [
    { path: "./fonts/merriweather-latin-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/merriweather-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/merriweather-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-serif",
  display: "swap",
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const icon = resolveSiteAssetUrl(settings.site_icon_url, DEFAULT_SITE_ICON)
  return {
    title: "Plant Pathology Lab - Shamir Research Institute",
    description: "Research in plant pathology, molecular diagnostics, biological control, and disease epidemiology",
    icons: {
      icon: [{ url: icon }],
      shortcut: [{ url: icon }],
      apple: [{ url: icon }],
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const comingSoon = headers().get(COMING_SOON_HEADER) === "1"
  if (comingSoon) {
    return (
      <html lang="en" className={`${inter.variable} ${merriweather.variable}`}>
        <body
          className="min-h-screen flex flex-col bg-background"
          style={{ backgroundImage: "none" }}
        >
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <main id="main-content" className="flex-1" tabIndex={-1}>
            {children}
          </main>
        </body>
      </html>
    )
  }

  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const contactEmail = settings?.contact_email || "liorgur@gri.org.il"
  const logoUrl = resolveSiteAssetUrl(settings?.site_logo_url, DEFAULT_SITE_LOGO)
  const announcementEnabled = settings?.announcement_enabled === "true"
  const announcementText = settings?.announcement_text || ""
  const navbarLeafSeparatorEnabled = settings?.navbar_leaf_separator_enabled !== "false"

  return (
    <html lang="en" className={`${inter.variable} ${merriweather.variable}`}>
      <body className="min-h-screen flex flex-col">
        <ColorPaletteProvider colorPaletteJson={settings?.color_palette} />
        {/* Skip to main content - first focusable element for keyboard/screen reader users */}
        <a
          href="#main-content"
          className="skip-link"
        >
          Skip to main content
        </a>
        <Header logoUrl={logoUrl} />
        {announcementEnabled && announcementText.trim() && navbarLeafSeparatorEnabled && (
          <>
            <div className="relative z-[4]">
              <AnnouncementBanner text={announcementText.trim()} />
            </div>
            <div
              className="h-[120px] -mt-[60px] -mb-[60px] w-full relative z-[5] pointer-events-none"
              style={{
                backgroundImage: "url(/leaf-rows-repeat.png)",
                backgroundRepeat: "repeat-x",
                backgroundPosition: "center",
                backgroundSize: "auto 120px",
                opacity: 0.85,
              }}
              aria-hidden="true"
            />
          </>
        )}
        {announcementEnabled && announcementText.trim() && !navbarLeafSeparatorEnabled && (
          <AnnouncementBanner text={announcementText.trim()} />
        )}
        {!announcementEnabled && navbarLeafSeparatorEnabled && (
          <div
            className="h-[120px] mt-[0px] -mb-[60px] w-full relative z-[5] pointer-events-none"
            style={{
              backgroundImage: "url(/leaf-rows-repeat.png)",
              backgroundRepeat: "repeat-x",
              backgroundPosition: "center",
              backgroundSize: "auto 120px",
              opacity: 0.85,
            }}
            aria-hidden="true"
          />
        )}
        <HomeReturnTracker />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer contactEmail={contactEmail} logoUrl={logoUrl} />
        <AccessibilityToolbar />
        <Toaster />
        <ScrollToTop />
      </body>
    </html>
  )
}
