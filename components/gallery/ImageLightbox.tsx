"use client"

import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, ChevronLeft, ChevronRight, Share2, Download, Calendar } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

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
}

interface ImageLightboxProps {
  images: GalleryImage[]
  currentIndex: number
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (direction: 'prev' | 'next') => void
}

export default function ImageLightbox({
  images,
  currentIndex,
  open,
  onOpenChange,
  onNavigate,
}: ImageLightboxProps) {
  const { toast } = useToast()
  const image = images[currentIndex]

  if (!image) return null

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(image.image_url)
      toast({
        title: "Link copied!",
        description: "Image URL copied to clipboard",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to copy",
        description: "Could not copy image URL",
      })
    }
  }

  const handleDownload = () => {
    window.open(image.image_url, '_blank')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[95vh] p-0 gap-0 [&>*:last-child]:hidden">
        {/* Image Container */}
        <div className="relative bg-black">
          <img 
            src={image.image_url} 
            alt={image.title}
            className="w-full h-auto max-h-[70vh] object-contain"
          />
          
          {/* Action Buttons - same style; close has darker bg */}
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <Button 
              type="button"
              size="icon" 
              variant="secondary" 
              onClick={handleShare}
              title="Share image link"
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button 
              type="button"
              size="icon" 
              variant="secondary" 
              onClick={handleDownload}
              title="Open full size"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button 
              type="button"
              size="icon" 
              variant="secondary"
              className="bg-black/70 text-white hover:bg-black/90 border-0"
              onClick={() => onOpenChange(false)}
              title="Close"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute left-4 top-1/2 -translate-y-1/2"
                onClick={() => onNavigate('prev')}
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute right-4 top-1/2 -translate-y-1/2"
                onClick={() => onNavigate('next')}
                disabled={currentIndex === images.length - 1}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </>
          )}

          {/* Image Counter */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
              {currentIndex + 1} / {images.length}
            </div>
          )}
        </div>

        {/* Image Details */}
        <div className="p-6 bg-background">
          <h2 className="text-2xl font-bold mb-2">{image.title}</h2>
          {image.description && (
            <p className="text-muted-foreground mb-4">{image.description}</p>
          )}
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
            {image.taken_date && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {formatDate(image.taken_date)}
              </span>
            )}
          </div>

          {image.tags && image.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {image.tags.map((tag, idx) => (
                <Badge key={idx} variant="outline">{tag}</Badge>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
