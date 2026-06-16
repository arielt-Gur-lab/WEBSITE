"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MarkdownEditor } from "@/components/shared/MarkdownEditor"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createPerson, updatePerson } from "@/lib/actions/people"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ImageSourceField } from "@/components/shared/ImageSourceField"
import { LAB_ROLE_LABELS } from "@/lib/constants/people"

interface Person {
  id: string
  entity_type?: "person" | "organization"
  organization_kind?: "university" | "institution" | null
  display_name?: string | null
  affiliation_id?: string | null
  first_name: string | null
  last_name: string | null
  slug: string
  lab_role: string | null
  email: string | null
  orcid: string | null
  bio: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  joined_year: number | null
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
  defaultEntityType?: "person" | "organization"
  defaultPersonKind?: "lab_member" | "external"
  affiliationOrganizations?: { id: string; display_name: string | null; slug: string }[]
}

const ROLES = Object.entries(LAB_ROLE_LABELS).map(([value, label]) => ({ value, label }))

const emptyForm = (
  entityType: "person" | "organization" = "person",
  personKind: "lab_member" | "external" = "lab_member"
) => ({
  entity_type: entityType,
  profile_kind: personKind,
  organization_kind: "institution" as "university" | "institution",
  display_name: "",
  affiliation_id: "",
  first_name: "",
  last_name: "",
  slug: "",
  lab_role: personKind === "external" ? null : "phd_student",
  email: "",
  orcid: "",
  bio: "",
  image_url: "",
  image_display_width: null as number | null,
  image_display_height: null as number | null,
  joined_year: personKind === "external" ? null : new Date().getFullYear(),
  left_year: null as number | null,
  is_alumni: false,
  phone: "",
  professional_title: "",
  linkedin_url: "",
  researchgate_url: "",
  googlescholar_url: "",
})

export default function PersonDialog({
  person,
  open,
  onOpenChange,
  defaultEntityType = "person",
  defaultPersonKind = "lab_member",
  affiliationOrganizations = [],
}: PersonDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState(emptyForm(defaultEntityType))
  const { toast } = useToast()
  const router = useRouter()

  const isEdit = !!person
  const isOrganization = formData.entity_type === "organization"
  const isExternalPerson = !isOrganization && formData.profile_kind === "external"

  useEffect(() => {
    if (person) {
      const personKind = (person.entity_type ?? "person") === "person" && !person.lab_role
        ? "external"
        : "lab_member"
      setFormData({
        entity_type: person.entity_type ?? "person",
        profile_kind: personKind,
        organization_kind: person.organization_kind ?? "institution",
        display_name: person.display_name || "",
        affiliation_id: person.affiliation_id || "",
        first_name: person.first_name || "",
        last_name: person.last_name || "",
        slug: person.slug || "",
        lab_role: person.lab_role || (personKind === "external" ? null : "phd_student"),
        email: person.email || "",
        orcid: person.orcid || "",
        bio: person.bio || "",
        image_url: person.image_url || "",
        image_display_width: person.image_display_width ?? null,
        image_display_height: person.image_display_height ?? null,
        joined_year: person.joined_year ?? (personKind === "external" ? null : new Date().getFullYear()),
        left_year: person.left_year ?? null,
        is_alumni: person.is_alumni ?? false,
        phone: person.phone || "",
        professional_title: person.professional_title || "",
        linkedin_url: person.linkedin_url || "",
        researchgate_url: person.researchgate_url || "",
        googlescholar_url: person.googlescholar_url || "",
      })
    } else {
      setFormData(emptyForm(defaultEntityType, defaultPersonKind))
    }
  }, [person, open, defaultEntityType, defaultPersonKind])

  const handleNameChange = (firstName: string, lastName: string) => {
    const slug = `${firstName}-${lastName}`.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
    setFormData({
      ...formData,
      first_name: firstName,
      last_name: lastName,
      slug: formData.slug || slug,
    })
  }

  const handleDisplayNameChange = (displayName: string) => {
    const slug = displayName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
    setFormData({
      ...formData,
      display_name: displayName,
      slug: formData.slug || slug,
    })
  }

  const buildPayload = () => {
    const base = {
      slug: formData.slug,
      entity_type: formData.entity_type,
      profile_kind: formData.profile_kind,
      affiliation_id: formData.affiliation_id || null,
      email: formData.email || null,
      bio: formData.bio || null,
      image_url: formData.image_url || null,
      image_display_width: formData.image_display_width ?? null,
      image_display_height: formData.image_display_height ?? null,
      phone: formData.phone || null,
      professional_title: formData.professional_title || null,
      linkedin_url: formData.linkedin_url || null,
    }

    if (isOrganization) {
      return {
        ...base,
        display_name: formData.display_name,
        affiliation_id: null,
        organization_kind: formData.organization_kind,
        first_name: null,
        last_name: null,
        lab_role: null,
        orcid: null,
        researchgate_url: null,
        googlescholar_url: null,
        joined_year: null,
        left_year: null,
        is_alumni: false,
      }
    }

    return {
      ...base,
      display_name: null,
      organization_kind: null,
      first_name: formData.first_name,
      last_name: formData.last_name,
      lab_role: isExternalPerson ? null : formData.lab_role,
      orcid: formData.orcid || null,
      joined_year: isExternalPerson ? null : formData.joined_year,
      left_year: isExternalPerson ? null : formData.left_year,
      is_alumni: isExternalPerson ? false : formData.is_alumni,
      researchgate_url: formData.researchgate_url || null,
      googlescholar_url: formData.googlescholar_url || null,
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = buildPayload()
      const result = isEdit
        ? await updatePerson(person.id, payload)
        : await createPerson(payload)

      if (result.error) {
        throw new Error(result.error)
      }

      const label = isOrganization
        ? formData.display_name
        : `${formData.first_name} ${formData.last_name}`.trim()

      toast({
        title: isEdit ? "Profile updated!" : "Profile added!",
        description: `"${label}" has been ${isEdit ? "updated" : "added"}.`,
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: isEdit ? "Error updating profile" : "Error adding profile",
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? isOrganization
                ? "Edit Organization"
                : "Edit Person"
              : isOrganization
                ? "Add Organization"
                : "Add Person"}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? "Update profile details" : "Add a new profile for people or organizations"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEdit && (
            <div>
              <Label htmlFor="entity_type">Profile type *</Label>
              <Select
                value={formData.entity_type}
                onValueChange={(value: "person" | "organization") =>
                  setFormData({ ...emptyForm(value, defaultPersonKind), slug: formData.slug })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="person">Person</SelectItem>
                  <SelectItem value="organization">Organization</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {isOrganization ? (
            <>
              <div>
                <Label htmlFor="display_name">Organization name *</Label>
                <Input
                  id="display_name"
                  value={formData.display_name}
                  onChange={(e) => handleDisplayNameChange(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="organization_kind">Organization type *</Label>
                <Select
                  value={formData.organization_kind}
                  onValueChange={(value: "university" | "institution") =>
                    setFormData({ ...formData, organization_kind: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="university">University</SelectItem>
                    <SelectItem value="institution">Institution / company</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Universities use /uni/… URLs; other organizations use /org/….
                </p>
              </div>
            </>
          ) : (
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
          )}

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

          {!isOrganization && (
            <>
              <div>
                <Label htmlFor="profile_kind">Person type *</Label>
                <Select
                  value={formData.profile_kind}
                  onValueChange={(value: "lab_member" | "external") =>
                    setFormData({
                      ...formData,
                      profile_kind: value,
                      affiliation_id: value === "external" ? formData.affiliation_id : "",
                      lab_role: value === "external" ? null : formData.lab_role || "phd_student",
                      joined_year: value === "external" ? null : formData.joined_year || new Date().getFullYear(),
                      left_year: value === "external" ? null : formData.left_year,
                      is_alumni: value === "external" ? false : formData.is_alumni,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lab_member">Lab team member</SelectItem>
                    <SelectItem value="external">External collaborator</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  External collaborators appear on /collaborators, not on /people.
                </p>
              </div>

              {isExternalPerson && (
                <div>
                  <Label htmlFor="affiliation_id">Organization affiliation</Label>
                  <Select
                    value={formData.affiliation_id || "none"}
                    onValueChange={(value) =>
                      setFormData({ ...formData, affiliation_id: value === "none" ? "" : value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select an organization" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No organization affiliation</SelectItem>
                      {affiliationOrganizations.map((organization) => (
                        <SelectItem key={organization.id} value={organization.id}>
                          {organization.display_name || organization.slug}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Create the university, institution, or company as an Organization first if it is not listed.
                  </p>
                </div>
              )}

              {!isExternalPerson && (
                <>
              <div>
                <Label htmlFor="lab_role">Lab role *</Label>
                <Select value={formData.lab_role || "phd_student"} onValueChange={(value) => setFormData({ ...formData, lab_role: value })}>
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
                  value={formData.joined_year ?? ""}
                  onChange={(e) => setFormData({ ...formData, joined_year: parseInt(e.target.value, 10) })}
                  min="1900"
                  max={new Date().getFullYear() + 10}
                  required
                />
              </div>
                </>
              )}
            </>
          )}

          <div>
            <Label htmlFor="professional_title">
              {isOrganization ? "Subtitle / type" : "Professional title"}
            </Label>
            <Input
              id="professional_title"
              value={formData.professional_title}
              onChange={(e) => setFormData({ ...formData, professional_title: e.target.value })}
              placeholder={
                isOrganization
                  ? "e.g. University, Company, Funding agency"
                  : isExternalPerson
                    ? "e.g. Visiting scientist, collaborator"
                    : "e.g. Plant Pathology and Entomology"
              }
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

          {!isOrganization && (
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
          )}

          {!isOrganization && (
            <>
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
            </>
          )}

          {isOrganization && (
            <div>
              <Label htmlFor="linkedin_url">Website URL</Label>
              <Input
                id="linkedin_url"
                type="url"
                value={formData.linkedin_url}
                onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                placeholder="https://university.edu/..."
              />
            </div>
          )}

          <ImageSourceField
            key={open ? (person?.id ?? "new") : "closed"}
            id="image_url"
            label={isOrganization ? "Logo / image" : "Portrait image"}
            value={formData.image_url}
            onChange={(v) => setFormData({ ...formData, image_url: v })}
            placeholder="https://example.com/photo.jpg"
            hint="Use Image URL or pick from Public folder."
            previewSize="sm"
            previewAspect="square"
            showDimensions
            displayWidth={formData.image_display_width}
            displayHeight={formData.image_display_height}
            onDisplaySizeChange={(w, h) => setFormData((prev) => ({ ...prev, image_display_width: w, image_display_height: h }))}
          />

          <div>
            <Label htmlFor="bio">{isOrganization ? "Description" : "Bio"}</Label>
            <p className="text-xs text-muted-foreground mb-1.5">
              Use the toolbar for formatting and links.
            </p>
            <MarkdownEditor
              id="bio"
              value={formData.bio}
              onChange={(v) => setFormData({ ...formData, bio: v })}
              placeholder={isOrganization ? "Organization description (optional)" : "Short bio (optional)"}
              minHeight="120px"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit
                ? "Save Changes"
                : isOrganization
                  ? "Add Organization"
                  : isExternalPerson
                    ? "Add External Collaborator"
                    : "Add Person"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
