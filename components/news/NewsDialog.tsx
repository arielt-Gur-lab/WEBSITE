"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MarkdownEditor } from "@/components/shared/MarkdownEditor"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createNewsItem, updateNewsItem } from "@/lib/actions/news"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

interface NewsItem {
  id: string
  title: string
  summary: string | null
  content: string | null
  published_at: string
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  linked_project_id?: string | null
}

interface Project {
  id: string
  title: string
}

interface NewsDialogProps {
  newsItem?: NewsItem | null
  projects?: Project[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Convert ISO string to date format (YYYY-MM-DD)
function toDateOnly(isoString: string): string {
  const date = new Date(isoString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export default function NewsDialog({
  newsItem,
  projects = [],
  open,
  onOpenChange,
}: NewsDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: newsItem?.title || "",
    summary: newsItem?.summary || "",
    content: newsItem?.content || "",
    image_url: newsItem?.image_url || "",
    image_display_width: newsItem?.image_display_width ?? null,
    image_display_height: newsItem?.image_display_height ?? null,
    published_at: newsItem?.published_at
      ? toDateOnly(newsItem.published_at)
      : toDateOnly(new Date().toISOString()),
    linked_project_id: newsItem?.linked_project_id || "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!newsItem

  // Sync form when opening for edit (or reset when creating)
  useEffect(() => {
    if (newsItem) {
      setFormData({
        title: newsItem.title || "",
        summary: newsItem.summary || "",
        content: newsItem.content || "",
        image_url: newsItem.image_url || "",
        image_display_width: newsItem.image_display_width ?? null,
        image_display_height: newsItem.image_display_height ?? null,
        published_at: newsItem.published_at
          ? toDateOnly(newsItem.published_at)
          : toDateOnly(new Date().toISOString()),
        linked_project_id: newsItem.linked_project_id || "",
      })
    } else {
      setFormData({
        title: "",
        summary: "",
        content: "",
        image_url: "",
        image_display_width: null,
        image_display_height: null,
        published_at: toDateOnly(new Date().toISOString()),
        linked_project_id: "",
      })
    }
  }, [newsItem, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Date-only: use noon UTC to avoid timezone edge cases
      const published_at = new Date(formData.published_at + "T12:00:00Z").toISOString()

      const result = isEdit
        ? await updateNewsItem(newsItem.id, {
            title: formData.title,
            summary: formData.summary || null,
            content: formData.content || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            published_at,
            linked_project_id: formData.linked_project_id || null,
          })
        : await createNewsItem({
            title: formData.title,
            summary: formData.summary || null,
            content: formData.content || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            published_at,
            linked_project_id: formData.linked_project_id || null,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "News item updated!" : "News item created!",
        description: `"${formData.title}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
      const createdId = !isEdit && (result as { data?: { id?: string } }).data?.id
      if (createdId) {
        router.push(`/admin/news/${createdId}/edit`)
      }
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating news item" : "Error creating news item",
        description: error.message || `Failed to ${isEdit ? "update" : "create"} news item.`,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit News Item" : "Create News Item"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the news item details below." : "Add a new news item or announcement."}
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
              placeholder="New Research Grant Awarded"
              required
            />
          </div>

          {projects.length > 0 && (
            <div>
              <Label htmlFor="linked_project">Related Project</Label>
              <Select
                value={formData.linked_project_id || "none"}
                onValueChange={(v) =>
                  setFormData({ ...formData, linked_project_id: v === "none" ? "" : v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a project (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Link this news item to a project for display on the project page
              </p>
            </div>
          )}

          {/* Published Date */}
          <div>
            <Label htmlFor="published_at">Published Date *</Label>
            <Input
              id="published_at"
              type="date"
              value={formData.published_at}
              onChange={(e) => setFormData({ ...formData, published_at: e.target.value })}
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              This determines the order of news items on the public page
            </p>
          </div>

          {/* Summary */}
          <div>
            <Label htmlFor="summary">Summary</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Optional. Use the toolbar for formatting and links.
            </p>
            <MarkdownEditor
              id="summary"
              value={formData.summary}
              onChange={(v) => setFormData({ ...formData, summary: v })}
              placeholder="Brief summary or headline (optional)"
              minHeight="80px"
            />
          </div>

          {/* Content */}
          <div>
            <Label htmlFor="content">Full Content</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Main article body. Use the toolbar for formatting, lists, and tables.
            </p>
            <MarkdownEditor
              id="content"
              value={formData.content}
              onChange={(v) => setFormData({ ...formData, content: v })}
              placeholder="Full text (optional)"
              minHeight="200px"
            />
          </div>

          <ImageSourceField
            key={open ? (newsItem?.id ?? "new") : "closed"}
            id="image_url"
            label="Featured Image"
            value={formData.image_url}
            onChange={(v) => setFormData({ ...formData, image_url: v })}
            placeholder="https://example.com/news-image.jpg"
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
              {isEdit ? "Save Changes" : "Create News Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
