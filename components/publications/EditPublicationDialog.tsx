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
import { updatePublication, fetchPublicationProjectIds } from "@/lib/actions/publications"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface Publication {
  id: string
  doi: string | null
  title: string
  authors: string[]
  journal: string
  year: number
  volume: string | null
  pages: string | null
  abstract: string | null
  citation_string: string
  pdf_url: string | null
  external_url: string | null
}

interface Project {
  id: string
  title: string
}

interface EditPublicationDialogProps {
  publication: Publication
  projects: Project[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditPublicationDialog({
  publication,
  projects,
  open,
  onOpenChange,
}: EditPublicationDialogProps) {
  const [loading, setLoading] = useState(false)
  const [projectIds, setProjectIds] = useState<string[]>([])
  const [formData, setFormData] = useState({
    title: publication.title,
    authors: publication.authors.join(", "),
    journal: publication.journal,
    year: publication.year.toString(),
    volume: publication.volume || "",
    pages: publication.pages || "",
    abstract: publication.abstract || "",
    doi: publication.doi || "",
    pdf_url: publication.pdf_url || "",
    external_url: publication.external_url || "",
  })
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (publication && open) {
      setFormData({
        title: publication.title,
        authors: publication.authors.join(", "),
        journal: publication.journal,
        year: publication.year.toString(),
        volume: publication.volume || "",
        pages: publication.pages || "",
        abstract: publication.abstract || "",
        doi: publication.doi || "",
        pdf_url: publication.pdf_url || "",
        external_url: publication.external_url || "",
      })
      fetchPublicationProjectIds(publication.id).then(setProjectIds)
    }
  }, [publication, open])

  const toggleProject = (id: string) => {
    setProjectIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Parse authors back to array
      const authorsArray = formData.authors
        .split(",")
        .map((a) => a.trim())
        .filter((a) => a.length > 0)

      const result = await updatePublication(publication.id, {
        title: formData.title,
        authors: authorsArray,
        journal: formData.journal,
        year: parseInt(formData.year),
        volume: formData.volume || null,
        pages: formData.pages || null,
        abstract: formData.abstract || null,
        doi: formData.doi || null,
        pdf_url: formData.pdf_url || null,
        external_url: formData.external_url || null,
        project_ids: projectIds,
      })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: "Publication updated!",
        description: "The publication has been successfully updated.",
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error updating publication",
        description: error.message || "Failed to update publication.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Publication</DialogTitle>
          <DialogDescription>
            Update the publication details below.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>

          {/* Authors */}
          <div>
            <Label htmlFor="authors">Authors (comma-separated) *</Label>
            <Input
              id="authors"
              value={formData.authors}
              onChange={(e) =>
                setFormData({ ...formData, authors: e.target.value })
              }
              placeholder="Smith, J., Doe, A., Johnson, B."
              required
            />
          </div>

          {/* Journal */}
          <div>
            <Label htmlFor="journal">Journal *</Label>
            <Input
              id="journal"
              value={formData.journal}
              onChange={(e) =>
                setFormData({ ...formData, journal: e.target.value })
              }
              required
            />
          </div>

          {/* Year, Volume, Pages */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="year">Year *</Label>
              <Input
                id="year"
                type="number"
                value={formData.year}
                onChange={(e) =>
                  setFormData({ ...formData, year: e.target.value })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="volume">Volume</Label>
              <Input
                id="volume"
                value={formData.volume}
                onChange={(e) =>
                  setFormData({ ...formData, volume: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="pages">Pages</Label>
              <Input
                id="pages"
                value={formData.pages}
                onChange={(e) =>
                  setFormData({ ...formData, pages: e.target.value })
                }
              />
            </div>
          </div>

          {/* DOI */}
          <div>
            <Label htmlFor="doi">DOI</Label>
            <Input
              id="doi"
              value={formData.doi}
              onChange={(e) =>
                setFormData({ ...formData, doi: e.target.value })
              }
              placeholder="10.1234/example"
            />
          </div>

          {/* Abstract */}
          <div>
            <Label htmlFor="abstract">Abstract</Label>
            <MarkdownEditor
              id="abstract"
              value={formData.abstract}
              onChange={(v) => setFormData({ ...formData, abstract: v })}
              placeholder="Publication abstract..."
              minHeight="120px"
            />
          </div>

          {/* URLs */}
          <div>
            <Label htmlFor="pdf_url">PDF URL</Label>
            <Input
              id="pdf_url"
              type="url"
              value={formData.pdf_url}
              onChange={(e) =>
                setFormData({ ...formData, pdf_url: e.target.value })
              }
              placeholder="https://example.com/paper.pdf"
            />
          </div>

          <div>
            <Label htmlFor="external_url">External URL</Label>
            <Input
              id="external_url"
              type="url"
              value={formData.external_url}
              onChange={(e) =>
                setFormData({ ...formData, external_url: e.target.value })
              }
              placeholder="https://example.com/publication"
            />
          </div>

          {projects.length > 0 && (
            <div>
              <Label>Related Projects</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Link this publication to projects for display on project pages.
              </p>
              <div className="max-h-40 overflow-y-auto rounded-lg border p-3 space-y-2">
                {projects.map((p) => (
                  <label
                    key={p.id}
                    className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 rounded px-2 py-1"
                  >
                    <input
                      type="checkbox"
                      checked={projectIds.includes(p.id)}
                      onChange={() => toggleProject(p.id)}
                      className="rounded border-input"
                    />
                    <span className="text-sm">{p.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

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
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
