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
import { createProject, updateProject } from "@/lib/actions/projects"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

interface Theme {
  id: string
  name: string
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
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
}

interface ProjectDialogProps {
  project?: Project | null
  themes: Theme[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ProjectDialog({
  project,
  themes,
  open,
  onOpenChange,
}: ProjectDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: project?.title || "",
    slug: project?.slug || "",
    description: project?.description || "",
    theme_id: project?.theme_id || "",
    status: project?.status || "active",
    start_date: project?.start_date || "",
    end_date: project?.end_date || "",
    image_url: project?.image_url || "",
    image_display_width: project?.image_display_width ?? null,
    image_display_height: project?.image_display_height ?? null,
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
        image_url: project.image_url || "",
        image_display_width: project.image_display_width ?? null,
        image_display_height: project.image_display_height ?? null,
      })
    } else {
      setFormData({
        title: "",
        slug: "",
        description: "",
        theme_id: "",
        status: "active",
        start_date: "",
        end_date: "",
        image_url: "",
        image_display_width: null,
        image_display_height: null,
      })
    }
  }, [project, open])

  // Auto-generate slug from title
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
      const result = isEdit
        ? await updateProject(project.id, {
            ...formData,
            theme_id: formData.theme_id || null,
            start_date: formData.start_date || null,
            end_date: formData.end_date || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
          })
        : await createProject({
            ...formData,
            theme_id: formData.theme_id || null,
            start_date: formData.start_date || null,
            end_date: formData.end_date || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "Project updated!" : "Project created!",
        description: `"${formData.title}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating project" : "Error creating project",
        description: error.message || `Failed to ${isEdit ? "update" : "create"} project.`,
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
          {/* Title */}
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

          {/* Slug */}
          <div>
            <Label htmlFor="slug">Slug (URL-friendly) *</Label>
            <Input
              id="slug"
              value={formData.slug}
              onChange={(e) =>
                setFormData({ ...formData, slug: e.target.value })
              }
              placeholder="disease-detection-wheat"
              required
            />
          </div>

          {/* Theme */}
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

          {/* Status */}
          <div>
            <Label htmlFor="status">Status *</Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) =>
                  setFormData({ ...formData, start_date: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="end_date">End Date</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) =>
                  setFormData({ ...formData, end_date: e.target.value })
                }
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Supports Markdown: **bold**, *italic*, bullets (- item), [links](url).
            </p>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={5}
              placeholder="Project overview, goals, and outcomes..."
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
            onDisplaySizeChange={(w, h) => setFormData(prev => ({ ...prev, image_display_width: w, image_display_height: h }))}
          />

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
