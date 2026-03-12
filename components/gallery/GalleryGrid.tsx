"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import ImageLightbox from "@/components/gallery/ImageLightbox"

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
  project_id?: string | null
}

interface ProjectOption {
  id: string
  slug: string
  title: string
}

interface GalleryGridProps {
  images: GalleryImage[]
  /** When false, category filter row is hidden (e.g. when showing only one project's images) */
  showCategoryFilter?: boolean
  /** Projects that have gallery images; when provided, project filter is shown */
  projects?: ProjectOption[]
}

const CATEGORY_LABELS: Record<string, string> = {
  general: 'All',
  lab_events: 'Lab Events',
  field_work: 'Field Work',
  team_photos: 'Team Photos',
  equipment: 'Equipment',
}

export default function GalleryGrid({ images, showCategoryFilter = true, projects = [] }: GalleryGridProps) {
  const [filter, setFilter] = useState<string>('general')
  const [projectFilter, setProjectFilter] = useState<string>('all')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const byCategory = filter === 'general' ? images : images.filter((img) => img.category === filter)
  const filteredImages =
    projectFilter === 'all'
      ? byCategory
      : byCategory.filter((img) => (img as GalleryImage & { project_id?: string }).project_id === projectFilter)

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index)
    setLightboxOpen(true)
  }

  const handleNavigate = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1)
    } else if (direction === 'next' && currentImageIndex < filteredImages.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1)
    }
  }

  return (
    <>
      {/* Category Filters */}
      {showCategoryFilter && (
      <div className="flex flex-wrap gap-2 mb-8">
        <Button 
          type="button"
          onClick={() => setFilter('general')} 
          variant={filter === 'general' ? 'default' : 'outline'}
        >
          All ({images.length})
        </Button>
        {Object.entries(CATEGORY_LABELS).filter(([key]) => key !== 'general').map(([value, label]) => {
          const count = images.filter(img => img.category === value).length
          if (count === 0) return null
          return (
            <Button 
              type="button"
              key={value}
              onClick={() => setFilter(value)} 
              variant={filter === value ? 'default' : 'outline'}
            >
              {label} ({count})
            </Button>
          )
        })}
      </div>
      )}

      {/* Project Filters */}
      {projects.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            type="button"
            onClick={() => setProjectFilter('all')}
            variant={projectFilter === 'all' ? 'default' : 'outline'}
          >
            All projects ({images.length})
          </Button>
          {projects.map((p) => {
            const count = images.filter(
              (img) => (img as GalleryImage & { project_id?: string }).project_id === p.id
            ).length
            return (
              <Button
                type="button"
                key={p.id}
                onClick={() => setProjectFilter(projectFilter === p.id ? 'all' : p.id)}
                variant={projectFilter === p.id ? 'default' : 'outline'}
              >
                {p.title} ({count})
              </Button>
            )
          })}
        </div>
      )}

      {/* Gallery Grid */}
      {filteredImages.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No images in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredImages.map((img, index) => (
            <div 
              key={img.id}
              className="relative aspect-square overflow-hidden rounded-lg cursor-pointer group"
              onClick={() => openLightbox(index)}
            >
              <img 
                src={img.thumbnail_url || img.image_url} 
                alt={img.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-8 h-8 text-white" />
                </div>
              </div>
              {/* Title Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white text-sm font-medium line-clamp-2">{img.title}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <ImageLightbox
        images={filteredImages}
        currentIndex={currentImageIndex}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        onNavigate={handleNavigate}
      />
    </>
  )
}
