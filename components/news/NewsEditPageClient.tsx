"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { updateNewsItem } from "@/lib/actions/news"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, ExternalLink } from "lucide-react"

function toDateOnly(isoString: string): string {
  const date = new Date(isoString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

interface NewsItem {
  id: string
  slug: string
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

interface NewsEditPageClientProps {
  newsItem: NewsItem
  projects: Project[]
}

export default function NewsEditPageClient({ newsItem: initialNewsItem, projects }: NewsEditPageClientProps) {
  const [newsItem, setNewsItem] = useState(initialNewsItem)
  const [editingBlock, setEditingBlock] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [editDraft, setEditDraft] = useState<Record<string, unknown>>({})
  const { toast } = useToast()
  const router = useRouter()

  const openEdit = useCallback((blockId: string, initial: Record<string, unknown>) => {
    setEditingBlock(blockId)
    setEditDraft(initial)
  }, [])

  const closeEdit = useCallback(() => setEditingBlock(null), [])

  const handleUpdate = useCallback(
    async (payload: {
      title?: string
      summary?: string | null
      content?: string | null
      published_at?: string
      image_url?: string | null
      image_display_width?: number | null
      image_display_height?: number | null
      linked_project_id?: string | null
    }) => {
      setSaving(true)
      const res = await updateNewsItem(newsItem.id, payload)
      setSaving(false)
      if (res.error) {
        toast({ variant: "destructive", title: "Error saving", description: res.error })
        return
      }
      const updated = (res as { data?: Partial<NewsItem> }).data
      if (updated) {
        const row = updated as Record<string, unknown>
        setNewsItem((prev) => ({
          ...prev,
          ...updated,
          published_at: (row.published_date as string) ?? (row.published_at as string) ?? prev.published_at,
        }))
      }
      toast({ title: "Saved" })
      setEditingBlock(null)
      router.refresh()
    },
    [newsItem.id, toast, router]
  )

  const linkedProject = projects.find((p) => p.id === newsItem.linked_project_id)

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link
              href="/admin/news"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to News
            </Link>
          </Button>
          <span className="text-muted-foreground">|</span>
          <span className="text-sm text-muted-foreground">
            Edit: <span className="font-medium text-foreground">{newsItem.title}</span>
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/news/${newsItem.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-1" />
              View on site
            </Link>
          </Button>
        </div>
      </div>

      <ContentSection className="border-b bg-muted/30">
        <div className="space-y-6">
          {/* Title & published date */}
          <EditableBlock
            blockId="title-date"
            label="Title and published date"
            isEmpty={!newsItem.title}
            isEditing={editingBlock === "title-date"}
            onEdit={() =>
              openEdit("title-date", {
                title: newsItem.title,
                published_at: toDateOnly(newsItem.published_at),
              })
            }
            onCancel={closeEdit}
            onSave={async () => {
              const published_at = new Date(
                (editDraft.published_at as string) + "T12:00:00Z"
              ).toISOString()
              await handleUpdate({
                title: (editDraft.title as string) || newsItem.title,
                published_at,
              })
            }}
            isSaving={saving}
            editContent={
              <div className="space-y-3">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={(editDraft.title as string) ?? newsItem.title}
                    onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                    placeholder="News title"
                  />
                </div>
                <div>
                  <Label>Published date</Label>
                  <Input
                    type="date"
                    value={(editDraft.published_at as string) ?? toDateOnly(newsItem.published_at)}
                    onChange={(e) => setEditDraft((d) => ({ ...d, published_at: e.target.value }))}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Determines the order of news items on the public page
                  </p>
                </div>
              </div>
            }
          >
            <div className="space-y-1">
              <p className="font-medium">{newsItem.title || "No title set. Add a title so the item displays correctly."}</p>
              <p className="text-sm text-muted-foreground">
                Published: {new Date(newsItem.published_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </EditableBlock>

          {/* Summary */}
          <EditableBlock
            blockId="summary"
            label="Summary"
            isEmpty={!newsItem.summary}
            isEditing={editingBlock === "summary"}
            onEdit={() => openEdit("summary", { summary: newsItem.summary ?? "" })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdate({ summary: (editDraft.summary as string) || null })
            }}
            isSaving={saving}
            editContent={
              <div>
                <Label>Summary</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Optional. Shown as preview on lists.
                </p>
                <MarkdownEditor
                  id="edit-summary"
                  value={(editDraft.summary as string) ?? newsItem.summary ?? ""}
                  onChange={(v) => setEditDraft((d) => ({ ...d, summary: v }))}
                  placeholder="Brief summary (optional)"
                  minHeight="80px"
                />
              </div>
            }
          >
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {newsItem.summary ? (
                <MarkdownContent>{newsItem.summary}</MarkdownContent>
              ) : (
                <p className="text-muted-foreground italic text-sm">No summary. Optional; add a short preview shown on news lists and cards.</p>
              )}
            </div>
          </EditableBlock>

          {/* Content */}
          <EditableBlock
            blockId="content"
            label="Full content"
            isEmpty={!newsItem.content}
            isEditing={editingBlock === "content"}
            onEdit={() => openEdit("content", { content: newsItem.content ?? "" })}
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdate({ content: (editDraft.content as string) || null })
            }}
            isSaving={saving}
            editContent={
              <div>
                <Label>Full content</Label>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Main article body. Use the toolbar for formatting.
                </p>
                <MarkdownEditor
                  id="edit-content"
                  value={(editDraft.content as string) ?? newsItem.content ?? ""}
                  onChange={(v) => setEditDraft((d) => ({ ...d, content: v }))}
                  placeholder="Full text (optional)"
                  minHeight="200px"
                />
              </div>
            }
          >
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {newsItem.content ? (
                <MarkdownContent>{newsItem.content}</MarkdownContent>
              ) : (
                <p className="text-muted-foreground italic text-sm">No full content. Optional; add the main article body for the news detail page.</p>
              )}
            </div>
          </EditableBlock>

          {/* Image */}
          <EditableBlock
            blockId="image"
            label="Featured image"
            isEmpty={!newsItem.image_url}
            isEditing={editingBlock === "image"}
            onEdit={() =>
              openEdit("image", {
                image_url: newsItem.image_url ?? "",
                image_display_width: newsItem.image_display_width ?? null,
                image_display_height: newsItem.image_display_height ?? null,
              })
            }
            onCancel={closeEdit}
            onSave={async () => {
              await handleUpdate({
                image_url: (editDraft.image_url as string) || null,
                image_display_width: (editDraft.image_display_width as number | null) ?? null,
                image_display_height: (editDraft.image_display_height as number | null) ?? null,
              })
            }}
            isSaving={saving}
            editContent={
              <ImageSourceField
                id="edit-image_url"
                label="Featured image"
                value={(editDraft.image_url as string) ?? newsItem.image_url ?? ""}
                onChange={(v) => setEditDraft((d) => ({ ...d, image_url: v }))}
                placeholder="https://example.com/news-image.jpg"
                hint="Use Image URL or pick from Public folder."
                previewSize="md"
                showDimensions
                displayWidth={(editDraft.image_display_width as number | null) ?? newsItem.image_display_width ?? null}
                displayHeight={(editDraft.image_display_height as number | null) ?? newsItem.image_display_height ?? null}
                onDisplaySizeChange={(w, h) =>
                  setEditDraft((d) => ({ ...d, image_display_width: w, image_display_height: h }))
                }
              />
            }
          >
            <div>
              {newsItem.image_url ? (
                <img
                  src={newsItem.image_url}
                  alt=""
                  className="rounded-lg border object-cover max-h-48"
                />
              ) : (
                <p className="text-muted-foreground italic text-sm">No featured image. Optional; add an image to show on lists and the news detail page.</p>
              )}
            </div>
          </EditableBlock>

          {/* Linked project */}
          {projects.length > 0 && (
            <EditableBlock
              blockId="linked-project"
              label="Related project"
              isEmpty={!newsItem.linked_project_id}
              isEditing={editingBlock === "linked-project"}
              onEdit={() =>
                openEdit("linked-project", {
                  linked_project_id: newsItem.linked_project_id ?? "",
                })
              }
              onCancel={closeEdit}
              onSave={async () => {
                const v = editDraft.linked_project_id as string
                await handleUpdate({ linked_project_id: v || null })
              }}
              isSaving={saving}
              editContent={
                <div>
                  <Label>Related project</Label>
                  <Select
                    value={(editDraft.linked_project_id as string) || "none"}
                    onValueChange={(v) =>
                      setEditDraft((d) => ({ ...d, linked_project_id: v === "none" ? "" : v }))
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
              }
            >
              <div>
                {linkedProject ? (
                  <Link
                    href={`/admin/projects/${linkedProject.id}/edit`}
                    className="text-primary hover:underline"
                  >
                    {linkedProject.title}
                  </Link>
                ) : (
                  <p className="text-muted-foreground italic text-sm">No related project. Optional; link to a project to show this news on that project’s page.</p>
                )}
              </div>
            </EditableBlock>
          )}
        </div>
      </ContentSection>
    </div>
  )
}
