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
import { createCapability, updateCapability } from "@/lib/actions/capabilities"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

interface Capability {
  id: string
  name: string
  description: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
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
    name: capability?.name || "",
    description: capability?.description || "",
    image_url: capability?.image_url || "",
    image_display_width: capability?.image_display_width ?? null,
    image_display_height: capability?.image_display_height ?? null,
  })
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!capability

  useEffect(() => {
    if (capability) {
      setFormData({
        name: capability.name || "",
        description: capability.description || "",
        image_url: capability.image_url || "",
        image_display_width: capability.image_display_width ?? null,
        image_display_height: capability.image_display_height ?? null,
      })
    } else {
      setFormData({ name: "", description: "", image_url: "", image_display_width: null, image_display_height: null })
    }
  }, [capability, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = isEdit
        ? await updateCapability(capability.id, {
            name: formData.name,
            description: formData.description || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
          })
        : await createCapability({
            name: formData.name,
            description: formData.description || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "Capability updated!" : "Capability created!",
        description: `"${formData.name}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating capability" : "Error creating capability",
        description: error.message || `Failed to ${isEdit ? "update" : "create"} capability.`,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Capability" : "Create Capability"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the capability details below." : "Add a new lab capability or technique."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="PCR Amplification"
              required
            />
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
              rows={4}
              placeholder="Brief description of this capability or technique..."
            />
          </div>

          <ImageSourceField
            id="image_url"
            label="Image"
            value={formData.image_url}
            onChange={(v) => setFormData({ ...formData, image_url: v })}
            placeholder="https://example.com/technique-image.jpg"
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
              {isEdit ? "Save Changes" : "Create Capability"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
