"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ProjectCard, type ProjectWithTheme } from "@/components/projects/ProjectCard"
import { cn } from "@/lib/utils"

interface ProjectsWheelCarouselProps {
  projects: ProjectWithTheme[]
  sectionTitle?: string
}

const SWIPE_THRESHOLD = 50

function wrapIndex(index: number, total: number): number {
  if (total === 0) return 0
  return ((index % total) + total) % total
}

/** Shortest signed distance on a closed ring (last wraps before first). */
function circularOffset(index: number, activeIndex: number, total: number): number {
  let offset = index - activeIndex
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  return offset
}

function getCardStyle(offset: number, isMobile: boolean, total: number) {
  const abs = Math.abs(offset)
  const maxVisible = Math.max(2, Math.min(Math.floor(total / 2), isMobile ? 2 : 3))
  const angleStep = isMobile ? 30 : 34
  const spacing = isMobile ? 130 : 200
  const radius = isMobile ? 200 : 300

  if (abs > maxVisible) {
    return {
      translateX: 0,
      translateZ: -radius * 2,
      rotateY: -offset * angleStep,
      scale: 0.4,
      opacity: 0,
      zIndex: 0,
      pointerEvents: "none" as const,
    }
  }

  const rotateY = -offset * angleStep
  const translateX = offset * spacing
  const translateZ = abs === 0 ? 0 : -abs * (radius / maxVisible)
  const scale = 1 - abs * 0.1
  const opacity = Math.max(0.35, 1 - abs * 0.2)
  const zIndex = abs === 0 ? 10 : 20 - abs

  return {
    translateX,
    translateZ,
    rotateY,
    scale,
    opacity,
    zIndex,
    pointerEvents: "auto" as const,
  }
}

export default function ProjectsWheelCarousel({
  projects,
  sectionTitle,
}: ProjectsWheelCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const pointerStartX = useRef<number | null>(null)
  const total = projects.length

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    setActiveIndex((i) => wrapIndex(i, projects.length))
  }, [projects])

  const goPrev = useCallback(() => {
    setActiveIndex((i) => wrapIndex(i - 1, total))
  }, [total])

  const goNext = useCallback(() => {
    setActiveIndex((i) => wrapIndex(i + 1, total))
  }, [total])

  const focusIndex = useCallback((index: number) => {
    setActiveIndex(wrapIndex(index, total))
  }, [total])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        goPrev()
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        goNext()
      }
    },
    [goPrev, goNext]
  )

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerStartX.current = e.clientX
  }, [])

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (pointerStartX.current === null) return
      const delta = e.clientX - pointerStartX.current
      pointerStartX.current = null
      if (Math.abs(delta) < SWIPE_THRESHOLD) return
      if (delta > 0) goPrev()
      else goNext()
    },
    [goPrev, goNext]
  )

  const activeProject = projects[activeIndex]

  if (total === 0) {
    return (
      <p className="text-center text-muted-foreground py-12">
        No projects in this category.
      </p>
    )
  }

  const cardWidth = isMobile ? "min(88vw, 360px)" : "min(46vw, 460px)"

  return (
    <section aria-labelledby="projects-carousel-heading">
      <h2 id="projects-carousel-heading" className="sr-only">
        Research projects carousel
      </h2>

      {sectionTitle && (
        <h3 className="text-lg font-semibold text-foreground mb-6">
          {sectionTitle}
        </h3>
      )}

      <div
        role="region"
        aria-label="Project carousel"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStartX.current = null
        }}
        className="relative px-10 md:px-14 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {activeProject
            ? `Showing project ${activeIndex + 1} of ${total}: ${activeProject.title}`
            : ""}
        </p>

        <div
          className="relative mx-auto w-full max-w-5xl touch-pan-y"
          style={{
            height: isMobile ? "min(88vw, 480px)" : "min(52vw, 540px)",
            perspective: isMobile ? "1000px" : "1400px",
          }}
        >
          <div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            {projects.map((project, index) => {
              const offset = circularOffset(index, activeIndex, total)
              const style = getCardStyle(offset, isMobile, total)
              const isCenter = offset === 0

              return (
                <div
                  key={project.id}
                  className="absolute left-1/2 top-1/2 transition-[transform,opacity] duration-500 ease-out"
                  style={{
                    width: cardWidth,
                    transform: `translate(-50%, -50%) translateX(${style.translateX}px) translateZ(${style.translateZ}px)`,
                    opacity: style.opacity,
                    zIndex: style.zIndex,
                    pointerEvents: style.pointerEvents,
                    transformStyle: "preserve-3d",
                  }}
                >
                  <div
                    className="w-full transition-transform duration-500 ease-out"
                    style={{
                      transform: `rotateY(${style.rotateY}deg) scale(${style.scale})`,
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {isCenter ? (
                      <Link
                        href={`/projects/${project.slug}`}
                        className="block w-full no-underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
                        aria-current="true"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <ProjectCard
                          project={project}
                          imageSizes="(max-width: 768px) 88vw, 460px"
                          className="aspect-[3/4] w-full"
                          largeTitleArea
                        />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => focusIndex(index)}
                        className="block w-full text-left rounded-lg focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        aria-label={`Focus ${project.title}`}
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <ProjectCard
                          project={project}
                          showReadMore={false}
                          imageSizes="(max-width: 768px) 88vw, 460px"
                          className="aspect-[3/4] w-full"
                          largeTitleArea
                        />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous project"
              className={cn(
                "absolute left-0 top-1/2 z-30 -translate-y-1/2 rounded-full border bg-background/90 p-2 shadow-md transition-colors hover:bg-muted"
              )}
            >
              <ChevronLeft className="h-6 w-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next project"
              className={cn(
                "absolute right-0 top-1/2 z-30 -translate-y-1/2 rounded-full border bg-background/90 p-2 shadow-md transition-colors hover:bg-muted"
              )}
            >
              <ChevronRight className="h-6 w-6" aria-hidden />
            </button>
          </>
        )}

        {total > 1 && (
          <div
            className="mt-6 flex justify-center gap-2"
            role="tablist"
            aria-label="Carousel position"
          >
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Go to ${project.title}`}
                onClick={() => focusIndex(index)}
                className={cn(
                  "h-2 rounded-full transition-all",
                  index === activeIndex
                    ? "w-6 bg-primary"
                    : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
