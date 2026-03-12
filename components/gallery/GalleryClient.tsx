"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Star, Eye } from "lucide-react"
import GalleryDialog from "@/components/gallery/GalleryDialog"
import DeleteGalleryDialog from "@/components/gallery/DeleteGalleryDialog"

interface GalleryImage {
  id: string
  title: string
  description: string | null
  image_url: string
  thumbnail_url: string | null
  category: string
  taken_date: string | null
  photographer: string | null
  tags: string[]
  is_featured: boolean
  created_at: string
  updated_at: string
  project_id?: string | null
}

interface ProjectOption {
  id: string
  slug: string
  title: string
}

interface GalleryClientProps {
  initialImages: GalleryImage[]
  projects?: ProjectOption[]
}

const CATEGORY_LABELS: Record<string, string> = {
  general: 'General',
  lab_events: 'Lab Events',
  field_work: 'Field Work',
  team_photos: 'Team Photos',
  equipment: 'Equipment',
}

export default function GalleryClient({ initialImages, projects = [] }: GalleryClientProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [editImage, setEditImage] = useState<GalleryImage | null>(null)
  const [deleteImage, setDeleteImage] = useState<GalleryImage | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [projectFilter, setProjectFilter] = useState<string>('all')

  const byCategory = filter === 'all'
    ? initialImages
    : initialImages.filter((img) => img.category === filter)
  const filteredImages =
    projectFilter === 'all'
      ? byCategory
      : byCategory.filter((img) => (img as GalleryImage & { project_id?: string }).project_id === projectFilter)

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Gallery</h1>
            <p className="text-muted-foreground">
              Manage lab photos, group pictures, and research images
            </p>
          </div>
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Image
          </Button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            All ({initialImages.length})
          </Button>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => {
            const count = initialImages.filter((img) => img.category === value).length
            return (
              <Button
                type="button"
                key={value}
                size="sm"
                variant={filter === value ? "default" : "outline"}
                onClick={() => setFilter(value)}
              >
                {label} ({count})
              </Button>
            )
          })}
        </div>

        {/* Project Filters */}
        {projects.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={projectFilter === "all" ? "default" : "outline"}
              onClick={() => setProjectFilter("all")}
            >
              All projects
            </Button>
            {projects.map((p) => {
              const count = initialImages.filter(
                (img) => (img as GalleryImage & { project_id?: string }).project_id === p.id
              ).length
              if (count === 0) return null
              return (
                <Button
                  type="button"
                  key={p.id}
                  size="sm"
                  variant={projectFilter === p.id ? "default" : "outline"}
                  onClick={() => setProjectFilter(projectFilter === p.id ? "all" : p.id)}
                >
                  {p.title} ({count})
                </Button>
              )
            })}
          </div>
        )}

        {/* Gallery Grid */}
        {filteredImages.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {filter === "all" && projectFilter === "all"
                  ? "No images in gallery yet."
                  : `No images match the current filters.`}
              </p>
              <Button type="button" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Image
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredImages.map((image) => (
              <Card key={image.id} className="overflow-hidden group">
                {/* Image Thumbnail */}
                <div className="relative aspect-square bg-muted">
                  <img 
                    src={image.thumbnail_url || image.image_url} 
                    alt={image.title}
                    className="w-full h-full object-cover"
                  />
                  {image.is_featured && (
                    <div className="absolute top-2 right-2">
                      <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                    </div>
                  )}
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={(e) => { e.stopPropagation(); window.open(image.image_url, "_blank"); }}
                        title="View full size"
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={(e) => { e.stopPropagation(); setEditImage(image); }}
                        title="Edit"
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={(e) => { e.stopPropagation(); setDeleteImage(image); }}
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Image Info */}
                <CardContent className="p-3">
                  <p className="font-medium text-sm mb-1 line-clamp-1">{image.title}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {CATEGORY_LABELS[image.category] || image.category}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <GalleryDialog
        projects={projects}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {/* Edit Dialog */}
      <GalleryDialog
        galleryImage={editImage}
        projects={projects}
        open={!!editImage}
        onOpenChange={(open) => !open && setEditImage(null)}
      />

      {/* Delete Dialog */}
      {deleteImage && (
        <DeleteGalleryDialog
          imageId={deleteImage.id}
          imageTitle={deleteImage.title}
          open={!!deleteImage}
          onOpenChange={(open) => !open && setDeleteImage(null)}
        />
      )}
    </>
  )
}
