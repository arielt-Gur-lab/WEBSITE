"use client"

import { useRef, useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { MarkdownContent } from "@/components/shared/MarkdownContent"

interface Cap {
  id: string
  slug: string
  name: string
  description: string | null
  image_url: string | null
}

export default function CapabilitiesGridClient({
  capabilities,
}: {
  capabilities: Cap[]
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const centerIndex = Math.floor(capabilities.length / 2)
  const [focusedIndex, setFocusedIndex] = useState(centerIndex)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [lastHoveredIndex, setLastHoveredIndex] = useState<number>(centerIndex)
  const [hasHoveredEver, setHasHoveredEver] = useState(false)

  const effectiveIndex =
    hoverIndex !== null ? hoverIndex : hasHoveredEver ? lastHoveredIndex : focusedIndex

  useEffect(() => {
    const container = containerRef.current
    if (!container || capabilities.length === 0) return

    const cards = container.querySelectorAll("[data-cap-index]")

    const updateFocused = () => {
      if (hoverIndex !== null) return
      const viewportCenter = window.innerHeight / 2
      let closest = centerIndex
      let closestDist = Infinity

      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect()
        const center = rect.top + rect.height / 2
        const dist = Math.abs(center - viewportCenter)
        if (dist < closestDist) {
          closestDist = dist
          closest = i
        }
      })
      setFocusedIndex(closest)
    }

    const scrollHandler = () => requestAnimationFrame(updateFocused)

    window.addEventListener("scroll", scrollHandler, { passive: true })
    updateFocused()

    return () => window.removeEventListener("scroll", scrollHandler)
  }, [capabilities.length, centerIndex, hoverIndex])

  if (capabilities.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No capabilities listed yet.
      </p>
    )
  }

  return (
    <div
      ref={containerRef}
      className="grid md:grid-cols-3 gap-6"
    >
      {capabilities.map((cap, i) => {
        const slug = cap.slug || cap.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
        return (
        <Link
          key={cap.id}
          href={slug ? `/capabilities/${slug}` : "/capabilities"}
          className="block"
          data-cap-index={i}
          onMouseEnter={() => setHoverIndex(i)}
          onMouseLeave={() => {
            setHoverIndex(null)
            setLastHoveredIndex(i)
            setHasHoveredEver(true)
          }}
        >
        <Card
          className={`overflow-hidden group cursor-pointer transition-all duration-500 ease-out ${
            effectiveIndex === i
              ? "scale-105 shadow-xl ring-2 ring-primary/30 z-10"
              : "scale-[0.97] opacity-90 hover:opacity-100"
          }`}
        >
          <div className="relative aspect-square bg-muted">
            {cap.image_url ? (
              <>
                <div className="absolute inset-0 overflow-hidden">
                  <img
                    src={cap.image_url}
                    alt={cap.name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
                <h3 className="absolute bottom-4 left-4 right-4 text-white font-bold text-xl">
                  {cap.name}
                </h3>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20">
                <span className="text-6xl mb-4">🔬</span>
                <h3 className="font-bold text-xl px-4 text-center">{cap.name}</h3>
              </div>
            )}
          </div>
          {cap.description && (
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground line-clamp-3">
                <MarkdownContent>{cap.description}</MarkdownContent>
              </div>
            </CardContent>
          )}
        </Card>
        </Link>
      )})}
    </div>
  )
}
