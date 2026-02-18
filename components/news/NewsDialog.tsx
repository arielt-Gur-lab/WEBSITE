"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
}

interface NewsDialogProps {
  newsItem?: NewsItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Convert ISO string to datetime-local format (YYYY-MM-DDTHH:mm)
function toDatetimeLocal(isoString: string): string {
  const date = new Date(isoString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

export default function NewsDialog({
  newsItem,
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
      ? toDatetimeLocal(newsItem.published_at) 
      : toDatetimeLocal(new Date().toISOString()),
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
          ? toDatetimeLocal(newsItem.published_at)
          : toDatetimeLocal(new Date().toISOString()),
      })
    } else {
      setFormData({
        title: "",
        summary: "",
        content: "",
        image_url: "",
        image_display_width: null,
        image_display_height: null,
        published_at: toDatetimeLocal(new Date().toISOString()),
      })
    }
  }, [newsItem, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Convert datetime-local back to ISO string
      const published_at = new Date(formData.published_at).toISOString()

      const result = isEdit
        ? await updateNewsItem(newsItem.id, {
            title: formData.title,
            summary: formData.summary || null,
            content: formData.content || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            published_at,
          })
        : await createNewsItem({
            title: formData.title,
            summary: formData.summary || null,
            content: formData.content || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            published_at,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "News item updated!" : "News item created!",
        description: `"${formData.title}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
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

          {/* Published Date */}
          <div>
            <Label htmlFor="published_at">Published Date & Time *</Label>
            <Input
              id="published_at"
              type="datetime-local"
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
              Optional. Supports Markdown (**bold**, links).
            </p>
            <Textarea
              id="summary"
              value={formData.summary}
              onChange={(e) =>
                setFormData({ ...formData, summary: e.target.value })
              }
              rows={2}
              placeholder="Brief summary or headline (optional)"
            />
          </div>

          {/* Content */}
          <div>
            <Label htmlFor="content">Full Content</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Supports Markdown: **bold**, *italic*, bullets (- item), numbered lists (1. item). Use Enter for new lines.
            </p>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              rows={6}
              placeholder="Full text (optional). Enter = new line. - item = bullet (use dash, not *)."
            />
          </div>

          <ImageSourceField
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
