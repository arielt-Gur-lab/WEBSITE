"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  RELATIONSHIP_ROLE_LABELS,
  RELATIONSHIP_ROLES,
  type ProjectPersonLink,
  type RelationshipRole,
  getProfileDisplayName,
} from "@/lib/constants/people"
import { Plus, Trash2 } from "lucide-react"

interface ProfileOption {
  id: string
  slug: string
  entity_type?: "person" | "organization"
  display_name?: string | null
  first_name: string | null
  last_name: string | null
}

interface ProjectRelationshipPickerProps {
  profiles: ProfileOption[]
  links: ProjectPersonLink[]
  onChange: (links: ProjectPersonLink[]) => void
}

function makeEmptyLink(): ProjectPersonLink {
  return {
    person_id: "",
    relationship_role: "collaborator",
    relationship_title: null,
    relationship_note: null,
    display_order: 0,
  }
}

export default function ProjectRelationshipPicker({
  profiles,
  links,
  onChange,
}: ProjectRelationshipPickerProps) {
  const updateLink = (index: number, patch: Partial<ProjectPersonLink>) => {
    const next = links.map((link, i) => (i === index ? { ...link, ...patch } : link))
    onChange(next)
  }

  const removeLink = (index: number) => {
    onChange(links.filter((_, i) => i !== index))
  }

  const addLink = () => {
    onChange([
      ...links,
      {
        ...makeEmptyLink(),
        display_order: links.length,
      },
    ])
  }

  const profileLabel = (profile: ProfileOption) =>
    getProfileDisplayName({
      entity_type: (profile.entity_type ?? "person") as "person" | "organization",
      display_name: profile.display_name ?? null,
      first_name: profile.first_name,
      last_name: profile.last_name,
    })

  return (
    <div className="space-y-4">
      {links.length === 0 ? (
        <p className="text-sm text-muted-foreground">No profiles linked to this project yet.</p>
      ) : (
        links.map((link, index) => {
          const selectedProfile = profiles.find((p) => p.id === link.person_id)
          return (
            <div key={`${link.person_id}-${index}`} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="grid gap-3 flex-1 md:grid-cols-2">
                  <div>
                    <Label>Profile</Label>
                    <Select
                      value={link.person_id || undefined}
                      onValueChange={(value) => updateLink(index, { person_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select profile" />
                      </SelectTrigger>
                      <SelectContent>
                        {profiles.map((profile) => (
                          <SelectItem key={profile.id} value={profile.id}>
                            {profileLabel(profile)}
                            {profile.entity_type === "organization" ? " (Organization)" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Relationship role</Label>
                    <Select
                      value={link.relationship_role}
                      onValueChange={(value: RelationshipRole) =>
                        updateLink(index, { relationship_role: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RELATIONSHIP_ROLES.map((role) => (
                          <SelectItem key={role} value={role}>
                            {RELATIONSHIP_ROLE_LABELS[role]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Context title (optional)</Label>
                    <Input
                      value={link.relationship_title ?? ""}
                      onChange={(e) =>
                        updateLink(index, { relationship_title: e.target.value || null })
                      }
                      placeholder={selectedProfile ? profileLabel(selectedProfile) : "e.g. Lead collaborator"}
                    />
                  </div>
                  <div>
                    <Label>Display order</Label>
                    <Input
                      type="number"
                      min={0}
                      value={link.display_order}
                      onChange={(e) =>
                        updateLink(index, {
                          display_order: Number.isFinite(parseInt(e.target.value, 10))
                            ? parseInt(e.target.value, 10)
                            : 0,
                        })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Note (optional)</Label>
                    <Input
                      value={link.relationship_note ?? ""}
                      onChange={(e) =>
                        updateLink(index, { relationship_note: e.target.value || null })
                      }
                      placeholder="Short note shown on the project page"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeLink(index)}
                  aria-label="Remove profile link"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })
      )}

      <Button type="button" variant="outline" size="sm" onClick={addLink}>
        <Plus className="h-4 w-4 mr-2" />
        Add profile
      </Button>
    </div>
  )
}
