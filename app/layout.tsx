import type { Metadata } from "next"
import { Inter, Merriweather } from "next/font/google"
import "./globals.css"
import Header from "@/components/layout/Header"
import HomeReturnTracker from "@/components/layout/HomeReturnTracker"
import ScrollToTop from "@/components/shared/ScrollToTop"
import AnnouncementBanner from "@/components/layout/AnnouncementBanner"
import Footer from "@/components/layout/Footer"
import { Toaster } from "@/components/ui/toaster"
import AccessibilityToolbar from "@/components/shared/AccessibilityToolbar"
import { getSiteSettings } from "@/lib/db/queries"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const merriweather = Merriweather({
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  variable: "--font-serif",
})

export const metadata: Metadata = {
  title: "Plant Pathology Lab - Shamir Research Institute",
  description: "Research in plant pathology, molecular diagnostics, biological control, and disease epidemiology",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = (await getSiteSettings().catch(() => ({}))) as Record<string, string>
  const contactEmail = settings?.contact_email || "liorgur@gri.org.il"
  const announcementEnabled = settings?.announcement_enabled === "true"
  const announcementText = settings?.announcement_text || ""
  const navbarLeafSeparatorEnabled = settings?.navbar_leaf_separator_enabled !== "false"

  return (
    <html lang="en" className={`${inter.variable} ${merriweather.variable}`}>
      <body className="min-h-screen flex flex-col">
        {/* Skip to main content - first focusable element for keyboard/screen reader users */}
        <a
          href="#main-content"
          className="skip-link"
        >
          Skip to main content
        </a>
        <Header />
        {announcementEnabled && announcementText.trim() && navbarLeafSeparatorEnabled && (
          <div className="relative h-14 w-full -mb-[20px] overflow-hidden">
            {/* Leaf layer - full background */}
            <div
              className="absolute inset-0 z-[4] pointer-events-none"
              style={{
                backgroundImage: "url(/leaf-rows-repeat.png)",
                backgroundRepeat: "repeat-x",
                backgroundPosition: "center",
                backgroundSize: "auto 56px",
                opacity: 0.85,
              }}
              aria-hidden="true"
            />
            {/* Marquee - vertically centered, overlaps leaf */}
            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 z-[5]">
              <AnnouncementBanner text={announcementText.trim()} />
            </div>
          </div>
        )}
        {announcementEnabled && announcementText.trim() && !navbarLeafSeparatorEnabled && (
          <AnnouncementBanner text={announcementText.trim()} />
        )}
        {!announcementEnabled && navbarLeafSeparatorEnabled && (
          <div
            className="h-10 -mb-[20px] w-full relative z-[5] pointer-events-none"
            style={{
              backgroundImage: "url(/leaf-rows-repeat.png)",
              backgroundRepeat: "repeat-x",
              backgroundPosition: "center",
              backgroundSize: "auto 40px",
              opacity: 0.85,
            }}
            aria-hidden="true"
          />
        )}
        <HomeReturnTracker />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer contactEmail={contactEmail} />
        <AccessibilityToolbar />
        <Toaster />
        <ScrollToTop />
      </body>
    </html>
  )
}
