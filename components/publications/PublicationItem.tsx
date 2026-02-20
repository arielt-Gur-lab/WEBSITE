"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import EditPublicationDialog from "@/components/publications/EditPublicationDialog"
import DeletePublicationDialog from "@/components/publications/DeletePublicationDialog"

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
  created_at: string
  updated_at: string
}

interface Project {
  id: string
  title: string
}

interface PublicationItemProps {
  publication: Publication
  projects: Project[]
}

export default function PublicationItem({ publication, projects }: PublicationItemProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-medium mb-1">{publication.title}</h3>
            <p className="text-sm text-muted-foreground mb-2">
              {publication.authors.join(", ")} ({publication.year})
            </p>
            <p className="text-sm text-muted-foreground">
              {publication.journal}
              {publication.volume && `, ${publication.volume}`}
              {publication.pages && `, ${publication.pages}`}
            </p>
            {publication.doi && (
              <p className="text-xs text-primary mt-2">
                DOI: {publication.doi}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      <EditPublicationDialog
        publication={publication}
        projects={projects}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <DeletePublicationDialog
        publicationId={publication.id}
        publicationTitle={publication.title}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  )
}
