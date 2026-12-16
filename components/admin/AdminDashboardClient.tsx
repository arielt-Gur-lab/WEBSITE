"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import PersonDialog from "@/components/people/PersonDialog"
import NewsDialog from "@/components/news/NewsDialog"
import { createProjectDraft } from "@/lib/actions/projects"
import { updateSiteSetting } from "@/lib/actions/site-settings"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Users } from "lucide-react"
import {
  EditMainPageTextDialog,
  EditJoinUsPageDialog,
  EditAnnouncementDialog,
  EditSiteBrandDialog,
  type JoinOpening,
} from "@/components/admin/SiteSettingsDialogs"
import { ColorPaletteDialog } from "@/components/admin/ColorPaletteDialog"
import { NetworkBordersDialog } from "@/components/admin/NetworkBordersDialog"
import { Plus, FileText, Type, Megaphone, Palette, Network, Image } from "lucide-react"
import { DEFAULT_SITE_ICON, DEFAULT_SITE_LOGO } from "@/lib/site-brand"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportFullSite, importFullSite } from "@/lib/actions/export-import"
import type { AdminAuth } from "@/lib/auth/admin-roles"
import { DeletionRequestsCard } from "@/components/admin/DeletionRequestsCard"
import type { DeletionRequest } from "@/lib/actions/deletion-requests"

interface Theme {
  id: string
  name: string
}

interface Person {
  id: string
  first_name: string
  last_name: string
  slug: string
}

interface AdminDashboardClientProps {
  adminAuth: AdminAuth | null
  counts: {
    themes: number
    projects: number
    people: number
    publications: number
    capabilities: number
    news: number
  }
  themes: Theme[]
  people: Person[]
  partnerProjects: { id: string; title: string; slug: string }[]
  ownedProjects: { id: string; title: string; slug: string }[]
  pendingDeletionRequests: DeletionRequest[]
  userEmail: string
  siteSettings: Record<string, string>
}

const DEFAULTS: Record<string, string> = {
  contact_email: "liorgur@gri.org.il",
  hero_title: "Advancing Plant Health Through Science",
  hero_description:
    "Our lab focuses on understanding plant-pathogen interactions, developing rapid diagnostic tools, and creating sustainable disease management strategies.",
  hero_button_1_label: "Our Research",
  hero_button_1_href: "/projects",
  hero_button_2_label: "Publications",
  hero_button_2_href: "/publications",
  join_page_content: "",
  join_why: "",
  join_openings: "[]",
  join_openings_enabled: "true",
  join_before_apply: "",
  announcement_enabled: "false",
  announcement_text: "",
  navbar_leaf_separator_enabled: "true",
  home_recent_publications_count: "5",
}

export default function AdminDashboardClient({
  adminAuth,
  counts,
  themes,
  people,
  partnerProjects,
  ownedProjects,
  pendingDeletionRequests,
  userEmail,
  siteSettings,
}: AdminDashboardClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const role = adminAuth?.role ?? "admin"
  const showSiteContent = role === "admin"
  const showUsersCard = role === "admin"
  const isLabPartner = role === "lab_partner"
  const isAssistantAdmin = role === "assistant_admin"
  const showPublications = !isLabPartner && !isAssistantAdmin
  const navbarLeafSeparatorEnabled = siteSettings.navbar_leaf_separator_enabled !== "false"
  const [personOpen, setPersonOpen] = useState(false)
  const [projectCreating, setProjectCreating] = useState(false)
  const [newsOpen, setNewsOpen] = useState(false)
  const [mainPageTextOpen, setMainPageTextOpen] = useState(false)
  const [joinUsPageOpen, setJoinUsPageOpen] = useState(false)
  const [announcementOpen, setAnnouncementOpen] = useState(false)
  const [colorPaletteOpen, setColorPaletteOpen] = useState(false)
  const [networkBordersOpen, setNetworkBordersOpen] = useState(false)
  const [siteBrandOpen, setSiteBrandOpen] = useState(false)
  const [recentPublicationsCount, setRecentPublicationsCount] = useState(
    siteSettings.home_recent_publications_count ?? DEFAULTS.home_recent_publications_count
  )
  const [savingCount, setSavingCount] = useState(false)
  const [savingNavbar, setSavingNavbar] = useState(false)
  const [navbarSeparatorEnabled, setNavbarSeparatorEnabled] = useState(navbarLeafSeparatorEnabled)
  const [contactEmailValue, setContactEmailValue] = useState(
    siteSettings.contact_email ?? DEFAULTS.contact_email
  )
  const [savingContactEmail, setSavingContactEmail] = useState(false)

  useEffect(() => {
    setRecentPublicationsCount(siteSettings.home_recent_publications_count ?? DEFAULTS.home_recent_publications_count)
  }, [siteSettings.home_recent_publications_count])

  useEffect(() => {
    setNavbarSeparatorEnabled(navbarLeafSeparatorEnabled)
  }, [navbarLeafSeparatorEnabled])

  useEffect(() => {
    setContactEmailValue(siteSettings.contact_email ?? DEFAULTS.contact_email)
  }, [siteSettings.contact_email])

  const heroTitle = siteSettings.hero_title ?? DEFAULTS.hero_title
  const heroDescription = siteSettings.hero_description ?? DEFAULTS.hero_description
  const heroButton1Label = siteSettings.hero_button_1_label ?? DEFAULTS.hero_button_1_label
  const heroButton1Href = siteSettings.hero_button_1_href ?? DEFAULTS.hero_button_1_href
  const heroButton2Label = siteSettings.hero_button_2_label ?? DEFAULTS.hero_button_2_label
  const heroButton2Href = siteSettings.hero_button_2_href ?? DEFAULTS.hero_button_2_href
  const joinWhy = siteSettings.join_why ?? DEFAULTS.join_why
  const joinBeforeApply = siteSettings.join_before_apply ?? DEFAULTS.join_before_apply
  let joinOpenings: JoinOpening[] = []
  try {
    joinOpenings = JSON.parse(siteSettings.join_openings ?? DEFAULTS.join_openings) as JoinOpening[]
    if (!Array.isArray(joinOpenings)) joinOpenings = []
  } catch {
    joinOpenings = []
  }

  const joinOpeningsEnabled = siteSettings.join_openings_enabled !== "false"

  const announcementEnabled = siteSettings.announcement_enabled === "true"
  const announcementText = siteSettings.announcement_text ?? DEFAULTS.announcement_text

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {userEmail}</p>
      </div>

      {role === "admin" && pendingDeletionRequests.length > 0 && (
        <DeletionRequestsCard requests={pendingDeletionRequests} />
      )}

      {isAssistantAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Your projects</CardTitle>
            <CardDescription>
              Projects assigned to you by an admin
            </CardDescription>
          </CardHeader>
          <CardContent>
            {ownedProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No projects assigned yet. Ask a full admin to assign projects in Users.
              </p>
            ) : (
              <ul className="space-y-2">
                {ownedProjects.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/admin/projects/${p.id}/edit`}
                      className="flex w-full min-h-10 items-center rounded-md border border-input bg-background px-4 py-3 text-sm font-medium text-left whitespace-normal break-words hover:bg-accent hover:text-accent-foreground transition-colors"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {isLabPartner ? (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>My Projects</CardTitle>
              <CardDescription>
                {partnerProjects.length} project(s) you can edit
              </CardDescription>
            </CardHeader>
            <CardContent>
              {partnerProjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">No projects assigned yet.</p>
              ) : (
                <ul className="space-y-2">
                  {partnerProjects.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/admin/projects/${p.id}/edit`}
                        className="flex w-full min-h-10 items-center rounded-md border border-input bg-background px-4 py-3 text-sm font-medium text-left whitespace-normal break-words hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Gallery</CardTitle>
              <CardDescription>Images linked to your projects</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/gallery">Manage Gallery</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Research Areas</CardTitle>
              <CardDescription>{counts.themes} themes</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/themes">Manage Themes</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Projects</CardTitle>
              <CardDescription>{counts.projects} projects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="default"
                className="w-full"
                disabled={projectCreating}
                onClick={async () => {
                  setProjectCreating(true)
                  const res = await createProjectDraft()
                  setProjectCreating(false)
                  if (res.error) {
                    toast({ variant: "destructive", title: "Error creating project", description: res.error })
                    return
                  }
                  if (res.data?.id) router.push(`/admin/projects/${res.data.id}/edit`)
                }}
              >
                {projectCreating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Plus className="h-4 w-4 mr-2" />
                Quick Add
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/projects">Manage Projects</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lab Members</CardTitle>
              <CardDescription>{counts.people} people</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="default"
                className="w-full"
                onClick={() => setPersonOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Quick Add
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/people">Manage People</Link>
              </Button>
            </CardContent>
          </Card>

          {showPublications && (
          <Card>
            <CardHeader>
              <CardTitle>Publications</CardTitle>
              <CardDescription>{counts.publications} publications</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/publications">Manage Publications</Link>
              </Button>
            </CardContent>
          </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Capabilities</CardTitle>
              <CardDescription>{counts.capabilities} capabilities</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/capabilities">Manage Capabilities</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>News & Events</CardTitle>
              <CardDescription>{counts.news} news items</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="default"
                className="w-full"
                onClick={() => setNewsOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Quick Add
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/news">Manage News</Link>
              </Button>
            </CardContent>
          </Card>

          {showUsersCard && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Users
                </CardTitle>
                <CardDescription>Manage admin users and roles</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/admin/users">Manage Users</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {showSiteContent && (
      <Card>
        <CardHeader>
          <CardTitle>Site Content</CardTitle>
          <CardDescription>
            Edit hardcoded text shown across the public site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-2 mb-2">
            <ExportButton
              onExport={exportFullSite}
              label="Export All"
              filename={`gur-lab-site-backup-${new Date().toISOString().slice(0, 10)}.json`}
            />
            <ImportButton
              onImport={importFullSite}
              label="Import All"
              confirmMessage="This will replace ALL site content (themes, projects, people, capabilities, news, site settings). Continue?"
            />
          </div>
          <div className="flex flex-col gap-4 py-4 border-t space-y-4">
            <div className="flex items-end gap-2">
              <div>
                <Label htmlFor="home_recent_publications_count">Recent Publications Count</Label>
                <Input
                  id="home_recent_publications_count"
                  type="number"
                  min={1}
                  max={20}
                  value={recentPublicationsCount}
                  onChange={(e) => setRecentPublicationsCount(e.target.value)}
                  className="w-20 mt-1"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-xs"
                disabled={savingCount}
                onClick={async () => {
                  const num = parseInt(recentPublicationsCount, 10)
                  if (isNaN(num) || num < 1 || num > 20) {
                    toast({ variant: "destructive", title: "Invalid value", description: "Enter a number between 1 and 20" })
                    return
                  }
                  setSavingCount(true)
                  const res = await updateSiteSetting("home_recent_publications_count", String(num))
                  setSavingCount(false)
                  if (res?.error) {
                    toast({ variant: "destructive", title: "Error", description: res.error })
                    return
                  }
                  toast({ title: "Recent publications count updated!" })
                  router.refresh()
                }}
              >
                {savingCount && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                Save
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="navbar_leaf_separator_enabled"
                checked={navbarSeparatorEnabled}
                disabled={savingNavbar}
                onChange={async (e) => {
                  const checked = e.target.checked
                  setNavbarSeparatorEnabled(checked)
                  setSavingNavbar(true)
                  const res = await updateSiteSetting("navbar_leaf_separator_enabled", checked ? "true" : "false")
                  setSavingNavbar(false)
                  if (res?.error) {
                    setNavbarSeparatorEnabled(!checked)
                    toast({ variant: "destructive", title: "Error", description: res.error })
                    return
                  }
                  toast({ title: "Navbar separator updated!" })
                  router.refresh()
                }}
                className="h-4 w-4 rounded border-input"
              />
              <Label htmlFor="navbar_leaf_separator_enabled" className="text-sm font-medium cursor-pointer">
                Navbar Separator
              </Label>
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1 min-w-0 max-w-xs">
                <Label htmlFor="contact_email">Contact Email</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={contactEmailValue}
                  onChange={(e) => setContactEmailValue(e.target.value)}
                  placeholder="contact@example.org"
                  className="mt-1"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-xs"
                disabled={savingContactEmail}
                onClick={async () => {
                  const value = contactEmailValue.trim()
                  if (!value) {
                    toast({ variant: "destructive", title: "Invalid value", description: "Enter an email" })
                    return
                  }
                  setSavingContactEmail(true)
                  const res = await updateSiteSetting("contact_email", value)
                  setSavingContactEmail(false)
                  if (res?.error) {
                    toast({ variant: "destructive", title: "Error", description: res.error })
                    return
                  }
                  toast({ title: "Contact email updated!" })
                  router.refresh()
                }}
              >
                {savingContactEmail && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                Save
              </Button>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setSiteBrandOpen(true)}
          >
            <Image className="h-4 w-4 mr-2" />
            Site Logo & Icon
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setAnnouncementOpen(true)}
          >
            <Megaphone className="h-4 w-4 mr-2" />
            Edit Announcement Banner
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setMainPageTextOpen(true)}
          >
            <Type className="h-4 w-4 mr-2" />
            Edit Main Page Text
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setJoinUsPageOpen(true)}
          >
            <FileText className="h-4 w-4 mr-2" />
            Edit Join Us Page
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setColorPaletteOpen(true)}
          >
            <Palette className="h-4 w-4 mr-2" />
            Color Palette
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setNetworkBordersOpen(true)}
          >
            <Network className="h-4 w-4 mr-2" />
            Network graph borders
          </Button>
        </CardContent>
      </Card>
      )}

      <EditSiteBrandDialog
        open={siteBrandOpen}
        onOpenChange={setSiteBrandOpen}
        logoUrl={siteSettings.site_logo_url || DEFAULT_SITE_LOGO}
        iconUrl={siteSettings.site_icon_url || DEFAULT_SITE_ICON}
      />

      <NetworkBordersDialog
        open={networkBordersOpen}
        onOpenChange={setNetworkBordersOpen}
        themeBorderColor={siteSettings.network_theme_border_color}
        projectBorderColor={siteSettings.network_project_border_color}
      />

      <EditAnnouncementDialog
        open={announcementOpen}
        onOpenChange={setAnnouncementOpen}
        enabled={announcementEnabled}
        text={announcementText}
      />
      <EditMainPageTextDialog
        open={mainPageTextOpen}
        onOpenChange={setMainPageTextOpen}
        heroTitle={heroTitle}
        heroDescription={heroDescription}
        heroButton1Label={heroButton1Label}
        heroButton1Href={heroButton1Href}
        heroButton2Label={heroButton2Label}
        heroButton2Href={heroButton2Href}
      />
      <EditJoinUsPageDialog
        open={joinUsPageOpen}
        onOpenChange={setJoinUsPageOpen}
        joinWhy={joinWhy}
        joinOpenings={joinOpenings}
        joinOpeningsEnabled={joinOpeningsEnabled}
        joinBeforeApply={joinBeforeApply}
      />

      <PersonDialog open={personOpen} onOpenChange={setPersonOpen} />
      <NewsDialog open={newsOpen} onOpenChange={setNewsOpen} />
      <ColorPaletteDialog
        open={colorPaletteOpen}
        onOpenChange={setColorPaletteOpen}
        colorPaletteJson={siteSettings.color_palette}
      />
    </div>
  )
}
