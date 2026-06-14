"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MarkdownEditor } from "@/components/shared/MarkdownEditor"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createGalleryImage, updateGalleryImage } from "@/lib/actions/gallery"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

interface GalleryImage {
  id: string
  title: string
  description: string | null
  image_url: string
  thumbnail_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  category: string
  taken_date: string | null
  tags: string[]
  project_id?: string | null
}

interface ProjectOption {
  id: string
  slug: string
  title: string
}

interface GalleryDialogProps {
  galleryImage?: GalleryImage | null
  projects?: ProjectOption[]
  /** When set, project selector is hidden and this id is used for new images (e.g. from project edit page). */
  fixedProjectId?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'lab_events', label: 'Lab Events' },
  { value: 'field_work', label: 'Field Work' },
  { value: 'team_photos', label: 'Team Photos' },
  { value: 'equipment', label: 'Equipment' },
]

export default function GalleryDialog({
  galleryImage,
  projects = [],
  fixedProjectId,
  open,
  onOpenChange,
}: GalleryDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: galleryImage?.title || "",
    description: galleryImage?.description || "",
    image_url: galleryImage?.image_url || "",
    thumbnail_url: galleryImage?.thumbnail_url || "",
    image_display_width: galleryImage?.image_display_width ?? null,
    image_display_height: galleryImage?.image_display_height ?? null,
    category: galleryImage?.category || "general",
    taken_date: galleryImage?.taken_date || "",
    tags: galleryImage?.tags?.join(", ") || "",
    project_id: galleryImage?.project_id || fixedProjectId || "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!galleryImage

  useEffect(() => {
    if (galleryImage) {
      setFormData({
        title: galleryImage.title || "",
        description: galleryImage.description || "",
        image_url: galleryImage.image_url || "",
        thumbnail_url: galleryImage.thumbnail_url || "",
        image_display_width: galleryImage.image_display_width ?? null,
        image_display_height: galleryImage.image_display_height ?? null,
        category: galleryImage.category || "general",
        taken_date: galleryImage.taken_date || "",
        tags: galleryImage.tags?.join(", ") || "",
        project_id: galleryImage.project_id || "",
      })
    } else {
      setFormData({
        title: "",
        description: "",
        image_url: "",
        thumbnail_url: "",
        image_display_width: null,
        image_display_height: null,
        category: "general",
        taken_date: "",
        tags: "",
        project_id: fixedProjectId || "",
      })
    }
  }, [galleryImage, open, fixedProjectId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Parse tags from comma-separated string
      const tagsArray = formData.tags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0)

      const result = isEdit
        ? await updateGalleryImage(galleryImage.id, {
            title: formData.title,
            description: formData.description || null,
            image_url: formData.image_url,
            thumbnail_url: formData.thumbnail_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            category: formData.category,
            taken_date: formData.taken_date || null,
            tags: tagsArray,
            project_id: formData.project_id || null,
          })
        : await createGalleryImage({
            title: formData.title,
            description: formData.description || null,
            image_url: formData.image_url,
            thumbnail_url: formData.thumbnail_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            category: formData.category,
            taken_date: formData.taken_date || null,
            tags: tagsArray,
            project_id: fixedProjectId || formData.project_id || null,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "Image updated!" : "Image added!",
        description: `"${formData.title}" has been ${isEdit ? "updated" : "added"} to the gallery.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating image" : "Error adding image",
        description: error.message || `Failed to ${isEdit ? "update" : "add"} image.`,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Gallery Image" : "Add Gallery Image"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the image details below." : "Add a new image to the gallery."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Lab Team Meeting 2025"
              required
            />
          </div>

          <ImageSourceField
            key={open ? (galleryImage?.id ?? "new") : "closed"}
            id="image_url"
            label="Image"
            value={formData.image_url}
            onChange={(v) => setFormData({ ...formData, image_url: v })}
            placeholder="https://example.com/image.jpg"
            hint="Use Image URL or pick from Public folder."
            previewSize="lg"
            required
            showDimensions
            displayWidth={formData.image_display_width}
            displayHeight={formData.image_display_height}
            onDisplaySizeChange={(w, h) => setFormData(prev => ({ ...prev, image_display_width: w, image_display_height: h }))}
          />

          <div>
            <Label htmlFor="thumbnail_url">Thumbnail URL (optional)</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Leave empty to use the main image as thumbnail.
            </p>
            <Input
              id="thumbnail_url"
              type="url"
              value={formData.thumbnail_url}
              onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
              placeholder="https://example.com/thumbnail.jpg"
            />
            {formData.thumbnail_url && (
              <div className="mt-2">
                <img
                  src={formData.thumbnail_url}
                  alt="Thumbnail preview"
                  className="h-24 w-24 object-cover rounded-md border border-border"
                  onError={(e) => {
                    e.currentTarget.style.display = "none"
                  }}
                />
              </div>
            )}
          </div>

          {/* Project (optional); hidden when fixedProjectId is set */}
          {projects.length > 0 && !fixedProjectId && (
            <div>
              <Label htmlFor="project">Project</Label>
              <Select
                value={formData.project_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, project_id: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="No project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No project</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Link this image to a project to show it on the project page and in gallery filters.
              </p>
            </div>
          )}

          {/* Category */}
          <div>
            <Label htmlFor="category">Category *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Taken Date */}
          <div>
            <Label htmlFor="taken_date">Date Taken</Label>
            <Input
              id="taken_date"
              type="date"
              value={formData.taken_date}
              onChange={(e) => setFormData({ ...formData, taken_date: e.target.value })}
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <MarkdownEditor
              id="description"
              value={formData.description}
              onChange={(v) => setFormData({ ...formData, description: v })}
              placeholder="Brief description of the image..."
              minHeight="100px"
            />
          </div>

          {/* Tags */}
          <div>
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="microscopy, fungal culture, laboratory"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Separate tags with commas
            </p>
          </div>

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
              {isEdit ? "Save Changes" : "Add to Gallery"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
