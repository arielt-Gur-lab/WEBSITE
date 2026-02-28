"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import PersonDialog from "@/components/people/PersonDialog"
import NewsDialog from "@/components/news/NewsDialog"
import { createProjectDraft } from "@/lib/actions/projects"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import {
  EditContactEmailDialog,
  EditMainPageTextDialog,
  EditJoinUsPageDialog,
  EditAnnouncementDialog,
  EditNavbarSeparatorDialog,
  EditRecentPublicationsCountDialog,
  type JoinOpening,
} from "@/components/admin/SiteSettingsDialogs"
import { Plus, Mail, FileText, Type, Megaphone, Layout, BookOpen } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportFullSite, importFullSite } from "@/lib/actions/export-import"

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
  userEmail: string
  siteSettings: Record<string, string>
}

const DEFAULTS: Record<string, string> = {
  contact_email: "liorgur@gri.org.il",
  hero_title: "Advancing Plant Health Through Science",
  hero_description:
    "Our lab focuses on understanding plant-pathogen interactions, developing rapid diagnostic tools, and creating sustainable disease management strategies.",
  hero_button_1_label: "Our Research",
  hero_button_1_href: "/research",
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
  counts,
  themes,
  people,
  userEmail,
  siteSettings,
}: AdminDashboardClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [personOpen, setPersonOpen] = useState(false)
  const [projectCreating, setProjectCreating] = useState(false)
  const [newsOpen, setNewsOpen] = useState(false)
  const [contactEmailOpen, setContactEmailOpen] = useState(false)
  const [mainPageTextOpen, setMainPageTextOpen] = useState(false)
  const [joinUsPageOpen, setJoinUsPageOpen] = useState(false)
  const [announcementOpen, setAnnouncementOpen] = useState(false)
  const [navbarSeparatorOpen, setNavbarSeparatorOpen] = useState(false)
  const [recentPublicationsCountOpen, setRecentPublicationsCountOpen] = useState(false)

  const contactEmail = siteSettings.contact_email ?? DEFAULTS.contact_email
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
  const navbarLeafSeparatorEnabled = siteSettings.navbar_leaf_separator_enabled !== "false"

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {userEmail}</p>
      </div>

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
      </div>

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
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setRecentPublicationsCountOpen(true)}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Edit Recent Publications Count
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setNavbarSeparatorOpen(true)}
          >
            <Layout className="h-4 w-4 mr-2" />
            Navbar Separator (leaf image)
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
            onClick={() => setContactEmailOpen(true)}
          >
            <Mail className="h-4 w-4 mr-2" />
            Edit Contact Email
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
        </CardContent>
      </Card>

      <EditRecentPublicationsCountDialog
        open={recentPublicationsCountOpen}
        onOpenChange={setRecentPublicationsCountOpen}
        initialValue={siteSettings.home_recent_publications_count ?? DEFAULTS.home_recent_publications_count}
      />
      <EditNavbarSeparatorDialog
        open={navbarSeparatorOpen}
        onOpenChange={setNavbarSeparatorOpen}
        enabled={navbarLeafSeparatorEnabled}
      />
      <EditAnnouncementDialog
        open={announcementOpen}
        onOpenChange={setAnnouncementOpen}
        enabled={announcementEnabled}
        text={announcementText}
      />
      <EditContactEmailDialog
        open={contactEmailOpen}
        onOpenChange={setContactEmailOpen}
        initialValue={contactEmail}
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
    </div>
  )
}
