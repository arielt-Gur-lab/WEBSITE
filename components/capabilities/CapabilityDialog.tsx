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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createCapability, updateCapability } from "@/lib/actions/capabilities"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "capability"
}

interface Capability {
  id: string
  slug?: string
  name: string
  description: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
}

interface CapabilityDialogProps {
  capability?: Capability | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CapabilityDialog({
  capability,
  open,
  onOpenChange,
}: CapabilityDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image_url: "",
    image_display_width: null as number | null,
    image_display_height: null as number | null,
    intro_text: "",
    content: "",
    cta_heading: "",
    cta_text: "",
    cta_button_label: "",
    cta_button_url: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!capability

  useEffect(() => {
    if (capability) {
      setFormData({
        name: capability.name || "",
        slug: capability.slug || slugify(capability.name || ""),
        description: capability.description || "",
        image_url: capability.image_url || "",
        image_display_width: capability.image_display_width ?? null,
        image_display_height: capability.image_display_height ?? null,
        intro_text: capability.intro_text || "",
        content: capability.content || "",
        cta_heading: capability.cta_heading || "",
        cta_text: capability.cta_text || "",
        cta_button_label: capability.cta_button_label || "",
        cta_button_url: capability.cta_button_url || "",
      })
    } else {
      setFormData({
        name: "",
        slug: "",
        description: "",
        image_url: "",
        image_display_width: null,
        image_display_height: null,
        intro_text: "",
        content: "",
        cta_heading: "",
        cta_text: "",
        cta_button_label: "",
        cta_button_url: "",
      })
    }
  }, [capability, open])

  const handleNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      slug: isEdit ? prev.slug : slugify(name),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        name: formData.name,
        slug: formData.slug.trim() || undefined,
        description: formData.description || null,
        image_url: formData.image_url || null,
        image_display_width: formData.image_display_width ?? null,
        image_display_height: formData.image_display_height ?? null,
        intro_text: formData.intro_text || null,
        content: formData.content || null,
        cta_heading: formData.cta_heading || null,
        cta_text: formData.cta_text || null,
        cta_button_label: formData.cta_button_label || null,
        cta_button_url: formData.cta_button_url || null,
      }

      const result = isEdit
        ? await updateCapability(capability.id, payload)
        : await createCapability(payload)

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "Capability updated!" : "Capability created!",
        description: `"${formData.name}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating capability" : "Error creating capability",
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
          <DialogTitle>{isEdit ? "Edit Capability" : "Create Capability"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the capability details below." : "Add a new lab capability or technique."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="content">Page Content</TabsTrigger>
              <TabsTrigger value="cta">Call to Action</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="PCR Amplification"
                  required
                />
              </div>
              <div>
                <Label htmlFor="slug">URL Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="pcr-amplification"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used in the page URL. Auto-generated from name when creating.
                </p>
              </div>
              <div>
                <Label htmlFor="description">Short Description (card preview)</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Brief text shown on the capabilities grid. Use the toolbar for formatting.
                </p>
                <MarkdownEditor
                  id="description"
                  value={formData.description}
                  onChange={(v) => setFormData({ ...formData, description: v })}
                  placeholder="Brief description for the card..."
                  minHeight="100px"
                />
              </div>
              <ImageSourceField
                key={open ? (capability?.id ?? "new") : "closed"}
                id="image_url"
                label="Card Image"
                value={formData.image_url}
                onChange={(v) => setFormData({ ...formData, image_url: v })}
                placeholder="https://example.com/technique-image.jpg"
                hint="Shown on the grid card and detail page header."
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
                  Shown below the title on the detail page. Use the toolbar for formatting.
                </p>
                <MarkdownEditor
                  id="intro_text"
                  value={formData.intro_text}
                  onChange={(v) => setFormData({ ...formData, intro_text: v })}
                  placeholder="Introduction to this capability..."
                  minHeight="120px"
                />
              </div>
              <div>
                <Label htmlFor="content">Main Content</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Main article body. Use the toolbar for formatting, tables, and links.
                </p>
                <MarkdownEditor
                  id="content"
                  value={formData.content}
                  onChange={(v) => setFormData({ ...formData, content: v })}
                  placeholder="Detailed description, proof of work, figures..."
                  minHeight="280px"
                />
              </div>
            </TabsContent>

            <TabsContent value="cta" className="space-y-4">
              <div>
                <Label htmlFor="cta_heading">CTA Heading</Label>
                <Input
                  id="cta_heading"
                  value={formData.cta_heading}
                  onChange={(e) => setFormData({ ...formData, cta_heading: e.target.value })}
                  placeholder="Request This Service"
                />
              </div>
              <div>
                <Label htmlFor="cta_text">CTA Text</Label>
                <MarkdownEditor
                  id="cta_text"
                  value={formData.cta_text}
                  onChange={(v) => setFormData({ ...formData, cta_text: v })}
                  placeholder="Interested in this capability? Get in touch..."
                  minHeight="80px"
                />
              </div>
              <div>
                <Label htmlFor="cta_button_label">Button Label</Label>
                <Input
                  id="cta_button_label"
                  value={formData.cta_button_label}
                  onChange={(e) => setFormData({ ...formData, cta_button_label: e.target.value })}
                  placeholder="Contact Us"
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
              {isEdit ? "Save Changes" : "Create Capability"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
