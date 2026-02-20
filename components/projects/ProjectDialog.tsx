"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createProject, updateProject, setProjectPeople, fetchProjectPersonIds } from "@/lib/actions/projects"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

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

interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  theme_id: string | null
  status: string
  start_date: string | null
  end_date: string | null
  funding?: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
  findings?: string | null
  external_url?: string | null
  grant_url?: string | null
}

interface ProjectDialogProps {
  project?: Project | null
  themes: Theme[]
  people: Person[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ProjectDialog({
  project,
  themes,
  people,
  open,
  onOpenChange,
}: ProjectDialogProps) {
  const [loading, setLoading] = useState(false)
  const [personIds, setPersonIds] = useState<string[]>([])
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    theme_id: "",
    status: "active",
    start_date: "",
    end_date: "",
    funding: "",
    image_url: "",
    image_display_width: null as number | null,
    image_display_height: null as number | null,
    intro_text: "",
    content: "",
    cta_heading: "",
    cta_text: "",
    cta_button_label: "",
    cta_button_url: "",
    findings: "",
    external_url: "",
    grant_url: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!project

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || "",
        slug: project.slug || "",
        description: project.description || "",
        theme_id: project.theme_id || "",
        status: project.status || "active",
        start_date: project.start_date || "",
        end_date: project.end_date || "",
        funding: project.funding || "",
        image_url: project.image_url || "",
        image_display_width: project.image_display_width ?? null,
        image_display_height: project.image_display_height ?? null,
        intro_text: project.intro_text || "",
        content: project.content || "",
        cta_heading: project.cta_heading || "",
        cta_text: project.cta_text || "",
        cta_button_label: project.cta_button_label || "",
        cta_button_url: project.cta_button_url || "",
        findings: project.findings || "",
        external_url: project.external_url || "",
        grant_url: project.grant_url || "",
      })
      fetchProjectPersonIds(project.id).then(setPersonIds)
    } else {
      setFormData({
        title: "",
        slug: "",
        description: "",
        theme_id: "",
        status: "active",
        start_date: "",
        end_date: "",
        funding: "",
        image_url: "",
        image_display_width: null,
        image_display_height: null,
        intro_text: "",
        content: "",
        cta_heading: "",
        cta_text: "",
        cta_button_label: "",
        cta_button_url: "",
        findings: "",
        external_url: "",
        grant_url: "",
      })
      setPersonIds([])
    }
  }, [project, open])

  const togglePerson = (id: string) => {
    setPersonIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const handleTitleChange = (title: string) => {
    setFormData({
      ...formData,
      title,
      slug: formData.slug || title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        ...formData,
        theme_id: (formData.theme_id && formData.theme_id !== "none") ? formData.theme_id : null,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        funding: formData.funding || null,
        image_url: formData.image_url || null,
        image_display_width: formData.image_display_width ?? null,
        image_display_height: formData.image_display_height ?? null,
        intro_text: formData.intro_text || null,
        content: formData.content || null,
        cta_heading: formData.cta_heading || null,
        cta_text: formData.cta_text || null,
        cta_button_label: formData.cta_button_label || null,
        cta_button_url: formData.cta_button_url || null,
        findings: formData.findings || null,
        external_url: formData.external_url || null,
        grant_url: formData.grant_url || null,
      }

      const result = isEdit
        ? await updateProject(project.id, payload)
        : await createProject({
            title: payload.title,
            slug: payload.slug,
            description: payload.description,
            theme_id: payload.theme_id,
            status: payload.status,
            start_date: payload.start_date,
            end_date: payload.end_date,
            funding: payload.funding,
            image_url: payload.image_url,
            image_display_width: payload.image_display_width,
            image_display_height: payload.image_display_height,
            intro_text: payload.intro_text,
            content: payload.content,
            cta_heading: payload.cta_heading,
            cta_text: payload.cta_text,
            cta_button_label: payload.cta_button_label,
            cta_button_url: payload.cta_button_url,
            findings: payload.findings,
            external_url: payload.external_url,
            grant_url: payload.grant_url,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      if (isEdit) {
        const peopleResult = await setProjectPeople(project.id, personIds)
        if (peopleResult.error) {
          toast({
            variant: "destructive",
            title: "Project saved, but team update failed",
            description: peopleResult.error,
          })
        }
      } else if ((result as { data?: { id?: string } })?.data?.id) {
        await setProjectPeople((result as { data: { id: string } }).data.id, personIds)
      }

      toast({
        title: isEdit ? "Project updated!" : "Project created!",
        description: `"${formData.title}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating project" : "Error creating project",
        description: error instanceof Error ? error.message : "An error occurred.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Project" : "Create Project"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the project details below." : "Add a new research project."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="content">Page Content</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
              <TabsTrigger value="cta">Call to Action</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Disease Detection in Wheat"
                  required
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug (URL-friendly) *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="disease-detection-wheat"
                  required
                />
              </div>
              <div>
                <Label htmlFor="theme_id">Research Theme</Label>
                <Select
                  value={formData.theme_id || "none"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, theme_id: value === "none" ? "" : value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a theme (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {themes.map((theme) => (
                      <SelectItem key={theme.id} value={theme.id}>
                        {theme.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Short Description (card preview)</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Brief text shown on the projects grid. Supports Markdown.
                </p>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Project overview, goals..."
                />
              </div>
              <div>
                <Label htmlFor="funding">Funding</Label>
                <Input
                  id="funding"
                  value={formData.funding}
                  onChange={(e) => setFormData({ ...formData, funding: e.target.value })}
                  placeholder="e.g. Israel Science Foundation"
                />
              </div>
              <div>
                <Label htmlFor="external_url">External URL</Label>
                <Input
                  id="external_url"
                  value={formData.external_url}
                  onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
                  placeholder="https://..."
                />
                <p className="text-xs text-muted-foreground mt-1">Link to project page, GitHub, etc.</p>
              </div>
              <div>
                <Label htmlFor="grant_url">Grant Page URL</Label>
                <Input
                  id="grant_url"
                  value={formData.grant_url}
                  onChange={(e) => setFormData({ ...formData, grant_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <ImageSourceField
                id="image_url"
                label="Featured Image"
                value={formData.image_url}
                onChange={(v) => setFormData({ ...formData, image_url: v })}
                placeholder="https://example.com/project-image.jpg"
                hint="Use Image URL or pick from Public folder."
                previewSize="md"
                showDimensions
                displayWidth={formData.image_display_width}
                displayHeight={formData.image_display_height}
                onDisplaySizeChange={(w, h) =>
                  setFormData((prev) => ({ ...prev, image_display_width: w, image_display_height: h }))
                }
              />
            </TabsContent>

            <TabsContent value="content" className="space-y-4">
              <div>
                <Label htmlFor="intro_text">Intro Text</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Shown below the title on the detail page. Supports Markdown.
                </p>
                <Textarea
                  id="intro_text"
                  value={formData.intro_text}
                  onChange={(e) => setFormData({ ...formData, intro_text: e.target.value })}
                  rows={4}
                  placeholder="Project overview..."
                />
              </div>
              <div>
                <Label htmlFor="content">Main Content</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Main article body. Supports Markdown: **bold**, tables, images ![](url), etc.
                </p>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={12}
                  placeholder="Methodology, results, figures..."
                  className="font-mono text-sm"
                />
              </div>
              <div>
                <Label htmlFor="findings">Findings so far</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Interim results, key findings. Supports Markdown.
                </p>
                <Textarea
                  id="findings"
                  value={formData.findings}
                  onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                  rows={6}
                  placeholder="Key findings so far..."
                  className="font-mono text-sm"
                />
              </div>
            </TabsContent>

            <TabsContent value="team" className="space-y-4">
              <div>
                <Label>Team Members</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Select people working on this project.
                </p>
                <div className="max-h-48 overflow-y-auto rounded-lg border p-3 space-y-2">
                  {people.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No people in the lab yet.</p>
                  ) : (
                    people.map((person) => (
                      <label
                        key={person.id}
                        className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 rounded px-2 py-1"
                      >
                        <input
                          type="checkbox"
                          checked={personIds.includes(person.id)}
                          onChange={() => togglePerson(person.id)}
                          className="rounded border-input"
                        />
                        <span className="text-sm">
                          {person.first_name} {person.last_name}
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="cta" className="space-y-4">
              <div>
                <Label htmlFor="cta_heading">CTA Heading</Label>
                <Input
                  id="cta_heading"
                  value={formData.cta_heading}
                  onChange={(e) => setFormData({ ...formData, cta_heading: e.target.value })}
                  placeholder="Collaborate With Us"
                />
              </div>
              <div>
                <Label htmlFor="cta_text">CTA Text</Label>
                <Textarea
                  id="cta_text"
                  value={formData.cta_text}
                  onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                  rows={2}
                  placeholder="Interested in this project? Get in touch..."
                />
              </div>
              <div>
                <Label htmlFor="cta_button_label">Button Label</Label>
                <Input
                  id="cta_button_label"
                  value={formData.cta_button_label}
                  onChange={(e) => setFormData({ ...formData, cta_button_label: e.target.value })}
                  placeholder="Contact PI"
                />
              </div>
              <div>
                <Label htmlFor="cta_button_url">Button URL</Label>
                <Input
                  id="cta_button_url"
                  value={formData.cta_button_url}
                  onChange={(e) => setFormData({ ...formData, cta_button_url: e.target.value })}
                  placeholder="mailto:lab@example.com or /contact"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Use mailto:, full URL, or relative path like /contact
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
