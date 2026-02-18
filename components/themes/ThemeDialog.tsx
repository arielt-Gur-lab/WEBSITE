"use client"

import { useState, useEffect, useCallback } from "react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createTheme, updateTheme } from "@/lib/actions/themes"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface Theme {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
}

interface ThemeDialogProps {
  theme?: Theme | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ThemeDialog({
  theme,
  open,
  onOpenChange,
}: ThemeDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: theme?.name || "",
    slug: theme?.slug || "",
    description: theme?.description || "",
    icon: theme?.icon || "",
    icon_type: theme?.icon?.startsWith('http') ? 'image' : theme?.icon?.startsWith('/') ? 'file' : 'emoji',
  })
  const { toast } = useToast()
  const router = useRouter()
  const [publicImages, setPublicImages] = useState<string[]>([])
  const [loadingPublicImages, setLoadingPublicImages] = useState(false)

  const isEdit = !!theme

  const fetchPublicImages = useCallback(async () => {
    setLoadingPublicImages(true)
    try {
      const res = await fetch("/api/public-files")
      const data = await res.json()
      setPublicImages(Array.isArray(data) ? data : [])
    } catch {
      setPublicImages([])
    } finally {
      setLoadingPublicImages(false)
    }
  }, [])

  // Update form data when theme prop changes
  useEffect(() => {
    if (theme) {
      setFormData({
        name: theme.name || "",
        slug: theme.slug || "",
        description: theme.description || "",
        icon: theme.icon || "",
        icon_type: theme.icon?.startsWith('http') ? 'image' : theme.icon?.startsWith('/') ? 'file' : 'emoji',
      })
    } else {
      // Reset form for new theme
      setFormData({
        name: "",
        slug: "",
        description: "",
        icon: "",
        icon_type: 'emoji',
      })
    }
  }, [theme, open])

  // Refresh public folder file list when dialog opens (so new files show up)
  useEffect(() => {
    if (open) fetchPublicImages()
  }, [open, fetchPublicImages])

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: formData.slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = isEdit
        ? await updateTheme(theme.id, {
            name: formData.name,
            slug: formData.slug,
            description: formData.description || null,
            icon: formData.icon || null,
          })
        : await createTheme({
            name: formData.name,
            slug: formData.slug,
            description: formData.description || null,
            icon: formData.icon || null,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "Theme updated!" : "Theme created!",
        description: `"${formData.name}" has been ${isEdit ? "updated" : "created"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating theme" : "Error creating theme",
        description: error.message || `Failed to ${isEdit ? "update" : "create"} theme.`,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Theme" : "Create Theme"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the theme details below." : "Add a new research theme."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Molecular Diagnostics"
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
              placeholder="molecular-diagnostics"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Used in URLs, lowercase letters and hyphens only
            </p>
          </div>

          {/* Icon Type Selector */}
          <div>
            <Label>Icon Type</Label>
            <div className="flex gap-2 mt-2">
              <Button
                type="button"
                variant={formData.icon_type === 'emoji' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFormData({ ...formData, icon_type: 'emoji', icon: '' })}
              >
                Emoji
              </Button>
              <Button
                type="button"
                variant={formData.icon_type === 'image' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFormData({ ...formData, icon_type: 'image', icon: '' })}
              >
                Image URL
              </Button>
              <Button
                type="button"
                variant={formData.icon_type === 'file' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFormData({ ...formData, icon_type: 'file', icon: '' })}
              >
                From Public Folder
              </Button>
            </div>
          </div>

          {/* Icon Input */}
          <div>
            <Label htmlFor="icon">
              {formData.icon_type === 'emoji' 
                ? 'Icon (emoji)' 
                : formData.icon_type === 'file' 
                  ? 'Select from Public Folder' 
                  : 'Icon (image URL)'}
            </Label>
            
            {formData.icon_type === 'file' ? (
              <div className="flex gap-2 items-center">
                <Select
                  value={formData.icon}
                  onValueChange={(value) => setFormData({ ...formData, icon: value })}
                  disabled={loadingPublicImages}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={loadingPublicImages ? "Loading…" : "Select an image file"} />
                  </SelectTrigger>
                  <SelectContent>
                    {publicImages.map((filePath) => (
                      <SelectItem key={filePath} value={filePath}>
                        {filePath.split('/').pop()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={fetchPublicImages}
                  disabled={loadingPublicImages}
                  title="Refresh list (e.g. after adding new files)"
                >
                  <Loader2 className={`h-4 w-4 ${loadingPublicImages ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            ) : (
              <Input
                id="icon"
                value={formData.icon}
                onChange={(e) =>
                  setFormData({ ...formData, icon: e.target.value })
                }
                placeholder={formData.icon_type === 'emoji' ? '🔬 or 🌱' : 'https://example.com/icon.png'}
                type={formData.icon_type === 'image' ? 'url' : 'text'}
              />
            )}
            
            {/* Preview for all types */}
            {formData.icon && (formData.icon_type === 'image' || formData.icon_type === 'file') && (
              <div className="mt-2">
                <p className="text-xs text-muted-foreground mb-1">Preview:</p>
                <img 
                  src={formData.icon} 
                  alt="Icon preview" 
                  className="h-16 w-16 object-contain rounded border border-border p-2"
                  onError={(e) => {
                    e.currentTarget.style.display = "none"
                  }}
                />
              </div>
            )}
            {formData.icon_type === 'emoji' && formData.icon && (
              <div className="mt-2">
                <p className="text-xs text-muted-foreground mb-1">Preview:</p>
                <span className="text-4xl">{formData.icon}</span>
              </div>
            )}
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
              placeholder="Brief overview of this research theme..."
            />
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
              {isEdit ? "Save Changes" : "Create Theme"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
