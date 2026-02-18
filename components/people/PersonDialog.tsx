"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createPerson, updatePerson } from "@/lib/actions/people"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"

interface Person {
  id: string
  first_name: string
  last_name: string
  slug: string
  lab_role: string
  email: string | null
  orcid: string | null
  bio: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  joined_year: number
  left_year: number | null
  is_alumni: boolean
  phone?: string | null
  professional_title?: string | null
  linkedin_url?: string | null
  researchgate_url?: string | null
  googlescholar_url?: string | null
}

interface PersonDialogProps {
  person?: Person | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ROLES = [
  { value: 'pi', label: 'PI' },
  { value: 'postdoc', label: 'Postdoctoral Researcher' },
  { value: 'phd_student', label: 'PhD Student' },
  { value: 'msc_student', label: 'MSc Student' },
  { value: 'research_assistant', label: 'Research Assistant' },
  { value: 'tech', label: 'Lab Technician' },
  { value: 'alumni', label: 'Alumni' },
]

export default function PersonDialog({ person, open, onOpenChange }: PersonDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    first_name: person?.first_name || "",
    last_name: person?.last_name || "",
    slug: person?.slug || "",
    lab_role: person?.lab_role || "phd_student",
    email: person?.email || "",
    orcid: person?.orcid || "",
    bio: person?.bio || "",
    image_url: person?.image_url || "",
    image_display_width: person?.image_display_width ?? null,
    image_display_height: person?.image_display_height ?? null,
    joined_year: person?.joined_year || new Date().getFullYear(),
    is_alumni: person?.is_alumni || false,
    phone: person?.phone || "",
    professional_title: person?.professional_title || "",
    linkedin_url: person?.linkedin_url || "",
    researchgate_url: person?.researchgate_url || "",
    googlescholar_url: person?.googlescholar_url || "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!person

  useEffect(() => {
    if (person) {
      setFormData({
        first_name: person.first_name || "",
        last_name: person.last_name || "",
        slug: person.slug || "",
        lab_role: person.lab_role || "phd_student",
        email: person.email || "",
        orcid: person.orcid || "",
        bio: person.bio || "",
        image_url: person.image_url || "",
        image_display_width: person.image_display_width ?? null,
        image_display_height: person.image_display_height ?? null,
        joined_year: person.joined_year ?? new Date().getFullYear(),
        is_alumni: person.is_alumni ?? false,
        phone: person.phone || "",
        professional_title: person.professional_title || "",
        linkedin_url: person.linkedin_url || "",
        researchgate_url: person.researchgate_url || "",
        googlescholar_url: person.googlescholar_url || "",
      })
    } else {
      setFormData({
        first_name: "",
        last_name: "",
        slug: "",
        lab_role: "phd_student",
        email: "",
        orcid: "",
        bio: "",
        image_url: "",
        image_display_width: null,
        image_display_height: null,
        joined_year: new Date().getFullYear(),
        is_alumni: false,
        phone: "",
        professional_title: "",
        linkedin_url: "",
        researchgate_url: "",
        googlescholar_url: "",
      })
    }
  }, [person, open])

  // Auto-generate slug from name
  const handleNameChange = (firstName: string, lastName: string) => {
    const slug = `${firstName}-${lastName}`.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    setFormData({
      ...formData,
      first_name: firstName,
      last_name: lastName,
      slug: formData.slug || slug,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = isEdit
        ? await updatePerson(person.id, {
            first_name: formData.first_name,
            last_name: formData.last_name,
            slug: formData.slug,
            lab_role: formData.lab_role,
            email: formData.email || null,
            orcid: formData.orcid || null,
            bio: formData.bio || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            joined_year: formData.joined_year,
            is_alumni: formData.is_alumni,
            phone: formData.phone || null,
            professional_title: formData.professional_title || null,
            linkedin_url: formData.linkedin_url || null,
            researchgate_url: formData.researchgate_url || null,
            googlescholar_url: formData.googlescholar_url || null,
          })
        : await createPerson({
            first_name: formData.first_name,
            last_name: formData.last_name,
            slug: formData.slug,
            lab_role: formData.lab_role,
            email: formData.email || null,
            orcid: formData.orcid || null,
            bio: formData.bio || null,
            image_url: formData.image_url || null,
            image_display_width: formData.image_display_width ?? null,
            image_display_height: formData.image_display_height ?? null,
            joined_year: formData.joined_year,
            phone: formData.phone || null,
            professional_title: formData.professional_title || null,
            linkedin_url: formData.linkedin_url || null,
            researchgate_url: formData.researchgate_url || null,
            googlescholar_url: formData.googlescholar_url || null,
          })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: isEdit ? "Person updated!" : "Person added!",
        description: `"${formData.first_name} ${formData.last_name}" has been ${isEdit ? "updated" : "added"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating person" : "Error adding person",
        description: error.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Person" : "Add Person"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update person details" : "Add a new lab member"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="first_name">First Name *</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => handleNameChange(e.target.value, formData.last_name)}
                required
              />
            </div>
            <div>
              <Label htmlFor="last_name">Last Name *</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => handleNameChange(formData.first_name, e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="slug">Slug (URL-friendly) *</Label>
            <Input
              id="slug"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="john-doe"
              required
            />
          </div>

          <div>
            <Label htmlFor="lab_role">Role *</Label>
            <Select value={formData.lab_role} onValueChange={(value) => setFormData({ ...formData, lab_role: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((role) => (
                  <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="joined_year">Joined Year *</Label>
            <Input
              id="joined_year"
              type="number"
              value={formData.joined_year}
              onChange={(e) => setFormData({ ...formData, joined_year: parseInt(e.target.value) })}
              min="1900"
              max={new Date().getFullYear() + 10}
              required
            />
          </div>

          <div>
            <Label htmlFor="professional_title">Professional title</Label>
            <Input
              id="professional_title"
              value={formData.professional_title}
              onChange={(e) => setFormData({ ...formData, professional_title: e.target.value })}
              placeholder="e.g. Plant Pathology and Entomology"
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+972 ..."
            />
          </div>

          <div>
            <Label htmlFor="orcid">ORCID</Label>
            <Input
              id="orcid"
              value={formData.orcid}
              onChange={(e) => setFormData({ ...formData, orcid: e.target.value })}
              placeholder="0000-0002-1825-0097"
            />
          </div>

          <div>
            <Label htmlFor="linkedin_url">LinkedIn profile URL</Label>
            <Input
              id="linkedin_url"
              type="url"
              value={formData.linkedin_url}
              onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
              placeholder="https://linkedin.com/in/..."
            />
          </div>

          <div>
            <Label htmlFor="researchgate_url">ResearchGate profile URL</Label>
            <Input
              id="researchgate_url"
              type="url"
              value={formData.researchgate_url}
              onChange={(e) => setFormData({ ...formData, researchgate_url: e.target.value })}
              placeholder="https://researchgate.net/profile/..."
            />
          </div>

          <div>
            <Label htmlFor="googlescholar_url">Google Scholar profile URL</Label>
            <Input
              id="googlescholar_url"
              type="url"
              value={formData.googlescholar_url}
              onChange={(e) => setFormData({ ...formData, googlescholar_url: e.target.value })}
              placeholder="https://scholar.google.com/citations?user=..."
            />
          </div>

          <ImageSourceField
            id="image_url"
            label="Portrait Image"
            value={formData.image_url}
            onChange={(v) => setFormData({ ...formData, image_url: v })}
            placeholder="https://example.com/photo.jpg"
            hint="Use Image URL or pick from Public folder. LinkedIn URLs often don't display."
            previewSize="sm"
            previewAspect="square"
            showDimensions
            displayWidth={formData.image_display_width}
            displayHeight={formData.image_display_height}
            onDisplaySizeChange={(w, h) => setFormData(prev => ({ ...prev, image_display_width: w, image_display_height: h }))}
          />

          <div>
            <Label htmlFor="bio">Bio</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Supports Markdown: **bold**, *italic*, bullet lists (- item), [links](url).
            </p>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              placeholder="Short bio (optional). **bold**, *italic*, - bullets (dash only)."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Add Person"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
