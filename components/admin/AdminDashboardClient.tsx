"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import PersonDialog from "@/components/people/PersonDialog"
import ProjectDialog from "@/components/projects/ProjectDialog"
import NewsDialog from "@/components/news/NewsDialog"
import { Plus } from "lucide-react"

interface Theme {
  id: string
  name: string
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
  userEmail: string
}

export default function AdminDashboardClient({
  counts,
  themes,
  userEmail,
}: AdminDashboardClientProps) {
  const [personOpen, setPersonOpen] = useState(false)
  const [projectOpen, setProjectOpen] = useState(false)
  const [newsOpen, setNewsOpen] = useState(false)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {userEmail}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Research Themes</CardTitle>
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
              onClick={() => setProjectOpen(true)}
            >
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
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/admin/publications">Import Publication by DOI</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/publications">View Public Site</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <PersonDialog open={personOpen} onOpenChange={setPersonOpen} />
      <ProjectDialog
        themes={themes}
        open={projectOpen}
        onOpenChange={setProjectOpen}
      />
      <NewsDialog open={newsOpen} onOpenChange={setNewsOpen} />
    </div>
  )
}
