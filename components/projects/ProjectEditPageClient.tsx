"use client"

import { useState, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { MarkdownEditor } from "@/components/shared/MarkdownEditor"
import { ImageSourceField } from "@/components/shared/ImageSourceField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EditableBlock } from "@/components/projects/editable/EditableBlock"
import {
  updateProject,
  setProjectPeople,
  setProjectThemes,
  toggleProjectVisibility,
} from "@/lib/actions/projects"
import ProjectRelationshipPicker from "@/components/projects/ProjectRelationshipPicker"
import {
  RELATIONSHIP_ROLE_LABELS,
  RELATIONSHIP_ROLES,
  getProfileDisplayName,
  type ProjectPersonLink,
  type RelationshipRole,
  getProfilePath,
} from "@/lib/constants/people"
import { useToast } from "@/components/ui/use-toast"
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Eye,
  EyeOff,
  FlaskConical,
  Images,
  Plus,
  Users,
} from "lucide-react"
import GalleryDialog from "@/components/gallery/GalleryDialog"

interface Theme {
  id: string
  name: string
}

interface Person {
  id: string
  entity_type?: "person" | "organization"
  organization_kind?: "university" | "institution" | null
  display_name?: string | null
  first_name: string | null
  last_name: string | null
  slug: string
  image_url?: string | null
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
  funding?: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
  findings?: string | null
  external_url?: string | null
  grant_url?: string | null
  hidden?: boolean
  theme?: { id: string; name: string } | null
}

interface GalleryImageItem {
  id: string
  title: string
  image_url: string
  thumbnail_url?: string | null
  project_id?: string | null
}

interface ProjectEditPageClientProps {
  project: Project
  themes: Theme[]
  people: Person[]
  initialPersonLinks: ProjectPersonLink[]
  initialThemeIds?: string[]
  projectImages?: GalleryImageItem[]
}

function ThemesPicker({
  themes,
  selectedIds,
  onChange,
}: {
  themes: Theme[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}) {
  const toggle = (id: string) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((t) => t !== id)
        : [...selectedIds, id]
    )
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {themes.filter((t) => selectedIds.includes(t.id)).map((t) => (
          <span
            key={t.id}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary"
          >
            {t.name}
            <button
              type="button"
              onClick={() => toggle(t.id)}
              className="ml-1 rounded-full hover:bg-primary/20 p-0.5"
              aria-label={`Remove ${t.name}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="max-h-40 overflow-y-auto space-y-2 rounded border p-3">
        {themes.map((theme) => (
          <label
            key={theme.id}
            className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 rounded px-2 py-1"
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(theme.id)}
              onChange={() => toggle(theme.id)}
              className="rounded border-input"
            />
            <span className="text-sm">{theme.name}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-700 dark:text-green-400"
    case "completed":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
    case "paused":
      return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
    default:
      return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
  }
}

export default function ProjectEditPageClient({
  project: initialProject,
  themes,
  people,
  initialPersonLinks,
  initialThemeIds = [],
  projectImages = [],
}: ProjectEditPageClientProps) {
  const [project, setProject] = useState(initialProject)
  const [personLinks, setPersonLinks] = useState(initialPersonLinks)
  const [themeIds, setThemeIds] = useState(initialThemeIds)
  const [editingBlock, setEditingBlock] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [togglingVisibility, setTogglingVisibility] = useState(false)
  const [editDraft, setEditDraft] = useState<Record<string, unknown>>({})
  const [addImageOpen, setAddImageOpen] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const openEdit = useCallback((blockId: string, initial: Record<string, unknown>) => {
    setEditingBlock(blockId)
    setEditDraft(initial)
  }, [])

  const closeEdit = useCallback(() => setEditingBlock(null), [])

  const linkedProfiles = personLinks
    .map((link) => {
      const profile = people.find((p) => p.id === link.person_id)
      if (!profile) return null
      return { profile, link }
    })
    .filter(Boolean) as Array<{ profile: Person; link: ProjectPersonLink }>

  const groupedLinks = RELATIONSHIP_ROLES.reduce((acc, role) => {
    acc[role] = linkedProfiles.filter((item) => item.link.relationship_role === role)
    return acc
  }, {} as Record<RelationshipRole, Array<{ profile: Person; link: ProjectPersonLink }>>)
  const projectThemes = themes.filter((t) => themeIds.includes(t.id))
  const startYear = project.start_date ? new Date(project.start_date).getFullYear() : null
  const endYear = project.end_date ? new Date(project.end_date).getFullYear() : null
  const durationLabel =
    startYear && endYear
      ? `${startYear} — ${endYear}`
      : startYear
        ? `Started ${startYear}`
        : null

  const handleUpdateProject = async (payload: Record<string, unknown>) => {
    setSaving(true)
    const res = await updateProject(project.id, payload)
    setSaving(false)
    if (res.error) {
      toast({ variant: "destructive", title: "Error saving", description: res.error })
      return
    }
    const updated = (res as { data?: Partial<Project> }).data
    if (updated) setProject((prev) => ({ ...prev, ...updated }))
    toast({ title: "Saved" })
    setEditingBlock(null)
    router.refresh()
  }

  const handleSetPeople = async (links: ProjectPersonLink[]) => {
    const validLinks = links.filter((link) => link.person_id)
    setSaving(true)
    const res = await setProjectPeople(project.id, validLinks)
    setSaving(false)
    if (res.error) {
      toast({ variant: "destructive", title: "Error saving profiles", description: res.error })
      return
    }
    setPersonLinks(validLinks)
    toast({ title: "Profiles saved" })
    setEditingBlock(null)
    router.refresh()
  }

  const handleSetThemes = async (ids: string[]) => {
    setSaving(true)
    const res = await setProjectThemes(project.id, ids)
    setSaving(false)
    if (res.error) {
      toast({ variant: "destructive", title: "Error saving themes", description: res.error })
      return
    }
    setThemeIds(ids)
    toast({ title: "Themes saved" })
    router.refresh()
  }

  const handleToggleVisibility = async () => {
    setTogglingVisibility(true)
    const res = await toggleProjectVisibility(project.id)
    setTogglingVisibility(false)
    if (!res.error && res.data) {
      setProject((prev) => ({ ...prev, hidden: res.data!.hidden }))
      router.refresh()
    } else if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link
              href="/admin/projects"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to Projects
            </Link>
          </Button>
          <span className="text-muted-foreground">|</span>
          <span className="text-sm text-muted-foreground">
            Edit: <span className="font-medium text-foreground">{project.title}</span>
          </span>
        </div>
        <div className="flex gap-2">
          {!project.hidden && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/projects/${project.slug}`} target="_blank" rel="noopener noreferrer">
                View on site
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleVisibility}
            disabled={togglingVisibility}
          >
            {project.hidden ? (
              <>
                <Eye className="h-4 w-4 mr-1" />
                Show on site
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 mr-1" />
                Hide from site
              </>
            )}
          </Button>
        </div>
      </div>

      <ContentSection className="border-b bg-muted/30">
        <div className="space-y-6">
          {/* Metadata block */}
          <EditableBlock
            blockId="meta"
            label="Status, dates, URL slug"
            isEmpty={!durationLabel && !project.slug}
            isEditing={editingBlock === "meta"}
            onEdit={() => openEdit("meta", {
              status: project.status,
              start_date: project.start_date || "",
              end_date: project.end_date || "",
              slug: project.slug,
              description: project.description || "",
            })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdateProject({
                status: editDraft.status as string,
                start_date: (editDraft.start_date as string) || null,
                end_date: (editDraft.end_date as string) || null,
                slug: (editDraft.slug as string) || project.slug,
                description: (editDraft.description as string) || null,
              })
            }}
            isSaving={saving}
            editContent={
              <div className="space-y-3">
                <div>
                  <Label>Status</Label>
                  <Select
                    value={(editDraft.status as string) || "active"}
                    onValueChange={(v) => setEditDraft((d) => ({ ...d, status: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Start date</Label>
                    <Input
                      type="date"
                      value={(editDraft.start_date as string) || ""}
                      onChange={(e) => setEditDraft((d) => ({ ...d, start_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>End date</Label>
                    <Input
                      type="date"
                      value={(editDraft.end_date as string) || ""}
                      onChange={(e) => setEditDraft((d) => ({ ...d, end_date: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>URL slug</Label>
                  <Input
                    value={(editDraft.slug as string) || ""}
                    onChange={(e) => setEditDraft((d) => ({ ...d, slug: e.target.value }))}
                    placeholder="project-slug"
                  />
                </div>
                <div>
                  <Label>Short description (card preview)</Label>
                  <p className="text-xs text-muted-foreground mb-1">Brief text shown on the projects grid</p>
                  <MarkdownEditor
                    id="edit-description"
                    value={(editDraft.description as string) ?? project.description ?? ""}
                    onChange={(v) => setEditDraft((d) => ({ ...d, description: v }))}
                    placeholder="Project overview..."
                    minHeight="80px"
                    enableImageInsert
                  />
                </div>
              </div>
            }
          >
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
              {durationLabel && (
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" aria-hidden />
                  <time dateTime={project.start_date || undefined}>{durationLabel}</time>
                </span>
              )}
              <span className="text-muted-foreground">/projects/{project.slug}</span>
            </div>
          </EditableBlock>

          {/* Research areas block */}
          <EditableBlock
            blockId="themes"
            label="Research areas (נושאי מחקר)"
            isEmpty={projectThemes.length === 0}
            isEditing={editingBlock === "themes"}
            onEdit={() => openEdit("themes", { themeIds: [...themeIds] })}
            onCancel={closeEdit}
            onSave={async () => {
              const ids = (editDraft.themeIds as string[]) ?? themeIds
              await handleSetThemes(ids)
            }}
            isSaving={saving}
            editContent={
              <div>
                <Label>Select research areas linked to this project</Label>
                <p className="text-xs text-muted-foreground mb-3">
                  Choose one or more themes. These appear on the project card and in the network view.
                </p>
                <ThemesPicker
                  themes={themes}
                  selectedIds={(editDraft.themeIds as string[]) ?? themeIds}
                  onChange={(ids) => setEditDraft((d) => ({ ...d, themeIds: ids }))}
                />
              </div>
            }
          >
            <div className="flex flex-wrap items-center gap-2">
              {projectThemes.length > 0 ? (
                projectThemes.map((t) => (
                  <span
                    key={t.id}
                    className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary"
                  >
                    {t.name}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground text-sm">No research areas selected</span>
              )}
            </div>
          </EditableBlock>

          {/* Project images */}
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Images className="h-5 w-5" />
                Project images
              </h2>
              <Button type="button" variant="outline" size="sm" onClick={() => setAddImageOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add image
              </Button>
            </div>
            {projectImages.length === 0 ? (
              <p className="text-sm text-muted-foreground">No images linked to this project yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {projectImages.map((img) => (
                  <a
                    key={img.id}
                    href={img.image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg overflow-hidden border bg-muted aspect-square"
                  >
                    <img
                      src={img.thumbnail_url || img.image_url}
                      alt={img.title}
                      className="w-full h-full object-cover"
                    />
                    <p className="p-2 text-xs font-medium truncate">{img.title}</p>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Title block */}
          <EditableBlock
            blockId="title"
            label="Project title"
            isEmpty={!project.title}
            isEditing={editingBlock === "title"}
            onEdit={() => openEdit("title", { title: project.title })}
            onCancel={closeEdit}
            onSave={async () => {
              const t = (editDraft.title as string)?.trim()
              if (t) await handleUpdateProject({ title: t })
            }}
            isSaving={saving}
            editContent={
              <Input
                value={(editDraft.title as string) ?? project.title ?? ""}
                onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                placeholder="Project title"
              />
            }
          >
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
              {project.title || "Untitled"}
            </h1>
          </EditableBlock>

          {/* Intro text block */}
          <EditableBlock
            blockId="intro"
            label="Intro text (below title)"
            isEmpty={!project.intro_text}
            isEditing={editingBlock === "intro"}
            onEdit={() => openEdit("intro", { intro_text: project.intro_text || "" })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdateProject({ intro_text: (editDraft.intro_text as string) || null })
            }}
            isSaving={saving}
            editContent={
              <MarkdownEditor
                id="edit-intro-editor"
                value={(editDraft.intro_text as string) ?? project.intro_text ?? ""}
                onChange={(v) => setEditDraft((d) => ({ ...d, intro_text: v }))}
                placeholder="Intro text..."
                minHeight="120px"
                enableImageInsert
              />
            }
          >
            {project.intro_text ? (
              <div className="text-lg text-muted-foreground">
                <MarkdownContent>{project.intro_text}</MarkdownContent>
              </div>
            ) : (
              <p>Add intro text...</p>
            )}
          </EditableBlock>

          {/* Image block */}
          <EditableBlock
            blockId="image"
            label="Featured image"
            isEmpty={!project.image_url}
            isEditing={editingBlock === "image"}
            onEdit={() => openEdit("image", {
              image_url: project.image_url || "",
              image_display_width: project.image_display_width,
              image_display_height: project.image_display_height,
            })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdateProject({
                image_url: (editDraft.image_url as string) || null,
                image_display_width: editDraft.image_display_width as number | null ?? null,
                image_display_height: editDraft.image_display_height as number | null ?? null,
              })
            }}
            isSaving={saving}
            editContent={
              <div className="space-y-2">
                <ImageSourceField
                  id="edit-image"
                  label="Image URL"
                  value={(editDraft.image_url as string) ?? project.image_url ?? ""}
                  onChange={(v) => setEditDraft((d) => ({ ...d, image_url: v }))}
                  placeholder="https://..."
                  showDimensions
                  displayWidth={(editDraft.image_display_width as number | null) ?? project.image_display_width}
                  displayHeight={(editDraft.image_display_height as number | null) ?? project.image_display_height}
                  onDisplaySizeChange={(w, h) => setEditDraft((d) => ({ ...d, image_display_width: w, image_display_height: h }))}
                />
              </div>
            }
          >
            {project.image_url ? (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-md">
                <Image
                  src={project.image_url}
                  alt={project.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1152px) 100vw, 1152px"
                />
              </div>
            ) : (
              <p>Add featured image...</p>
            )}
          </EditableBlock>

          {/* Main content block */}
          <EditableBlock
            blockId="content"
            label="Main content"
            isEmpty={!project.content && !project.description}
            isEditing={editingBlock === "content"}
            onEdit={() => openEdit("content", {
              content: project.content || project.description || "",
            })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdateProject({
                content: (editDraft.content as string) || null,
              })
            }}
            isSaving={saving}
            editContent={
              <MarkdownEditor
                id="edit-content"
                value={(editDraft.content as string) ?? project.content ?? project.description ?? ""}
                onChange={(v) => setEditDraft((d) => ({ ...d, content: v }))}
                placeholder="Main content..."
                minHeight="200px"
                enableImageInsert
              />
            }
          >
            {(project.content || project.description) ? (
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <MarkdownContent>
                  {project.content || project.description || ""}
                </MarkdownContent>
              </div>
            ) : (
              <p>Add main content...</p>
            )}
          </EditableBlock>

          {/* Findings block */}
          <EditableBlock
            blockId="findings"
            label="Findings so far"
            isEmpty={!project.findings}
            isEditing={editingBlock === "findings"}
            onEdit={() => openEdit("findings", { findings: project.findings || "" })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdateProject({ findings: (editDraft.findings as string) || null })
            }}
            isSaving={saving}
            editContent={
              <MarkdownEditor
                id="edit-findings"
                value={(editDraft.findings as string) ?? project.findings ?? ""}
                onChange={(v) => setEditDraft((d) => ({ ...d, findings: v }))}
                placeholder="Key findings..."
                minHeight="150px"
                enableImageInsert
              />
            }
          >
            {project.findings ? (
              <div className="mt-8 pt-8 border-t">
                <h2 className="text-xl font-semibold mb-4 text-foreground">Findings so far</h2>
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <MarkdownContent>{project.findings}</MarkdownContent>
                </div>
              </div>
            ) : (
              <p>Add findings...</p>
            )}
          </EditableBlock>

          {/* Links + Funding block */}
          <EditableBlock
            blockId="links"
            label="External links and funding"
            isEmpty={!project.external_url && !project.grant_url && !project.funding}
            isEditing={editingBlock === "links"}
            onEdit={() => openEdit("links", {
              external_url: project.external_url || "",
              grant_url: project.grant_url || "",
              funding: project.funding || "",
            })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdateProject({
                external_url: (editDraft.external_url as string) || null,
                grant_url: (editDraft.grant_url as string) || null,
                funding: (editDraft.funding as string) || null,
              })
            }}
            isSaving={saving}
            editContent={
              <div className="space-y-3">
                <div>
                  <Label>External URL</Label>
                  <Input
                    value={(editDraft.external_url as string) ?? ""}
                    onChange={(e) => setEditDraft((d) => ({ ...d, external_url: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>Grant page URL</Label>
                  <Input
                    value={(editDraft.grant_url as string) ?? ""}
                    onChange={(e) => setEditDraft((d) => ({ ...d, grant_url: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>Funding</Label>
                  <Input
                    value={(editDraft.funding as string) ?? ""}
                    onChange={(e) => setEditDraft((d) => ({ ...d, funding: e.target.value }))}
                    placeholder="e.g. Israel Science Foundation"
                  />
                </div>
              </div>
            }
          >
            <div className="space-y-2">
              {(project.external_url || project.grant_url) && (
                <div className="flex flex-wrap gap-3">
                  {project.external_url && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={project.external_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" aria-hidden />
                        Learn more
                      </a>
                    </Button>
                  )}
                  {project.grant_url && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={project.grant_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" aria-hidden />
                        Grant page
                      </a>
                    </Button>
                  )}
                </div>
              )}
              {project.funding && (
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Funding:</strong> {project.funding}
                </p>
              )}
              {!project.external_url && !project.grant_url && !project.funding && (
                <p>Add links and funding...</p>
              )}
            </div>
          </EditableBlock>

          {/* Linked profiles block */}
          <div className="pt-8 mt-8 border-t">
            <EditableBlock
              blockId="team"
              label="Linked profiles"
              isEmpty={linkedProfiles.length === 0}
              isEditing={editingBlock === "team"}
              onEdit={() => openEdit("team", { personLinks: [...personLinks] })}
              onCancel={closeEdit}
              onSave={async () => {
                const links = (editDraft.personLinks as ProjectPersonLink[]) ?? personLinks
                await handleSetPeople(links)
              }}
              isSaving={saving}
              editContent={
                <ProjectRelationshipPicker
                  profiles={people}
                  links={(editDraft.personLinks as ProjectPersonLink[]) ?? personLinks}
                  onChange={(links) => setEditDraft((d) => ({ ...d, personLinks: links }))}
                />
            }
          >
            <div className="space-y-6">
              {linkedProfiles.length === 0 ? (
                <p>Add collaborators, acknowledged people, organizations, or other researchers...</p>
              ) : (
                RELATIONSHIP_ROLES.map((role) => {
                  const items = groupedLinks[role]
                  if (!items.length) return null
                  return (
                    <div key={role}>
                      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                        <Users className="h-5 w-5" aria-hidden />
                        {RELATIONSHIP_ROLE_LABELS[role]}
                      </h2>
                      <div className="flex flex-wrap gap-3">
                        {items.map(({ profile, link }) => (
                          <Link
                            key={`${profile.id}-${link.display_order}`}
                            href={getProfilePath({
                              entity_type: (profile.entity_type ?? "person") as "person" | "organization",
                              organization_kind: profile.organization_kind ?? null,
                              slug: profile.slug,
                            })}
                            className="inline-flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm transition-colors hover:bg-muted"
                          >
                            {profile.image_url && (
                              <span
                                className="h-8 w-8 shrink-0 rounded-full bg-muted bg-cover bg-center"
                                style={{ backgroundImage: `url(${profile.image_url})` }}
                              />
                            )}
                            <span>
                              {link.relationship_title ||
                                getProfileDisplayName({
                                  entity_type: (profile.entity_type ?? "person") as "person" | "organization",
                                  display_name: profile.display_name ?? null,
                                  first_name: profile.first_name,
                                  last_name: profile.last_name,
                                })}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </EditableBlock>
          </div>

          {/* CTA block */}
          <div className="pt-8 mt-8 border-t">
            <EditableBlock
              blockId="cta"
              label="Call to action"
              isEmpty={
                !project.cta_heading &&
                !project.cta_text &&
                !(project.cta_button_label && project.cta_button_url)
              }
              isEditing={editingBlock === "cta"}
              onEdit={() => openEdit("cta", {
                cta_heading: project.cta_heading || "",
                cta_text: project.cta_text || "",
                cta_button_label: project.cta_button_label || "",
                cta_button_url: project.cta_button_url || "",
              })}
              onCancel={closeEdit}
              onSave={async () => {
                await handleUpdateProject({
                  cta_heading: (editDraft.cta_heading as string) || null,
                  cta_text: (editDraft.cta_text as string) || null,
                  cta_button_label: (editDraft.cta_button_label as string) || null,
                  cta_button_url: (editDraft.cta_button_url as string) || null,
                })
              }}
              isSaving={saving}
              editContent={
                <div className="space-y-3">
                  <div>
                    <Label>CTA Heading</Label>
                    <Input
                      value={(editDraft.cta_heading as string) ?? ""}
                      onChange={(e) => setEditDraft((d) => ({ ...d, cta_heading: e.target.value }))}
                      placeholder="Collaborate With Us"
                    />
                  </div>
                  <div>
                    <Label>CTA Text</Label>
                    <MarkdownEditor
                      id="edit-cta-text"
                      value={(editDraft.cta_text as string) ?? ""}
                      onChange={(v) => setEditDraft((d) => ({ ...d, cta_text: v }))}
                      placeholder="Interested? Get in touch..."
                      minHeight="80px"
                      enableImageInsert
                    />
                  </div>
                  <div>
                    <Label>Button label</Label>
                    <Input
                      value={(editDraft.cta_button_label as string) ?? ""}
                      onChange={(e) => setEditDraft((d) => ({ ...d, cta_button_label: e.target.value }))}
                      placeholder="Contact PI"
                    />
                  </div>
                  <div>
                    <Label>Button URL</Label>
                    <Input
                      value={(editDraft.cta_button_url as string) ?? ""}
                      onChange={(e) => setEditDraft((d) => ({ ...d, cta_button_url: e.target.value }))}
                      placeholder="mailto:lab@example.com"
                    />
                  </div>
                </div>
            }
          >
            <div className="rounded-xl border bg-card p-8">
              {project.cta_heading && (
                <h2 className="text-xl font-semibold mb-3 text-foreground">
                  {project.cta_heading}
                </h2>
              )}
              {project.cta_text && (
                <div className="text-muted-foreground mb-6">
                  <MarkdownContent>{project.cta_text}</MarkdownContent>
                </div>
              )}
              {project.cta_button_label && project.cta_button_url && (
                <Button asChild>
                  <a
                    href={project.cta_button_url}
                    target={
                      project.cta_button_url.startsWith("mailto:") ||
                      project.cta_button_url.startsWith("http")
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      project.cta_button_url.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    {project.cta_button_label}
                  </a>
                </Button>
              )}
              {!project.cta_heading && !project.cta_text && !project.cta_button_label && (
                <p>Add call to action...</p>
              )}
            </div>
          </EditableBlock>
          </div>
        </div>
      </ContentSection>

      <GalleryDialog
        open={addImageOpen}
        onOpenChange={setAddImageOpen}
        fixedProjectId={project.id}
        projects={[]}
      />
    </div>
  )
}
