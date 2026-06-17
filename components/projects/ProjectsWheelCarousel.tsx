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

const VISIBLE_RANGE = 2
const SWIPE_THRESHOLD = 50

function getCardStyle(offset: number, isMobile: boolean) {
  const abs = Math.abs(offset)
  const angleStep = isMobile ? 28 : 38
  const spacing = isMobile ? 100 : 140
  const radius = isMobile ? 180 : 260

  if (abs > VISIBLE_RANGE) {
    return {
      transform: "translateX(0) rotateY(0deg) translateZ(-400px) scale(0.5)",
      opacity: 0,
      zIndex: 0,
      pointerEvents: "none" as const,
    }
  }

  const rotateY = -offset * angleStep
  const translateX = offset * spacing
  const translateZ = abs === 0 ? 0 : -abs * (radius / VISIBLE_RANGE)
  const scale = 1 - abs * 0.12
  const opacity = 1 - abs * 0.25

  return {
    transform: `translateX(${translateX}px) rotateY(${rotateY}deg) translateZ(${translateZ}px) scale(${scale})`,
    opacity,
    zIndex: VISIBLE_RANGE - abs + 1,
    pointerEvents: "auto" as const,
  }
}

export default function ProjectsWheelCarousel({
  projects,
  sectionTitle,
}: ProjectsWheelCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const regionRef = useRef<HTMLDivElement>(null)
  const pointerStartX = useRef<number | null>(null)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    setActiveIndex((i) => Math.min(i, Math.max(0, projects.length - 1)))
  }, [projects])

  const goPrev = useCallback(() => {
    setActiveIndex((i) => Math.max(0, i - 1))
  }, [])

  const goNext = useCallback(() => {
    setActiveIndex((i) => Math.min(projects.length - 1, i + 1))
  }, [projects.length])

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
  const canGoPrev = activeIndex > 0
  const canGoNext = activeIndex < projects.length - 1

  if (projects.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-12">
        No projects in this category.
      </p>
    )
  }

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
        ref={regionRef}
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
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {activeProject
            ? `Showing project ${activeIndex + 1} of ${projects.length}: ${activeProject.title}`
            : ""}
        </p>

        <div
          className="relative mx-auto h-[min(70vw,420px)] max-h-[420px] w-full max-w-4xl touch-pan-y"
          style={{ perspective: isMobile ? "900px" : "1200px" }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ transformStyle: "preserve-3d" }}
          >
            {projects.map((project, index) => {
              const offset = index - activeIndex
              const style = getCardStyle(offset, isMobile)
              const isCenter = offset === 0
              const cardWidth = isMobile ? "min(85vw, 320px)" : "min(42vw, 380px)"

              return (
                <div
                  key={project.id}
                  className="absolute w-full transition-[transform,opacity] duration-500 ease-out"
                  style={{
                    width: cardWidth,
                    maxWidth: isMobile ? 320 : 380,
                    transform: style.transform,
                    opacity: style.opacity,
                    zIndex: style.zIndex,
                    pointerEvents: style.pointerEvents,
                  }}
                >
                  {isCenter ? (
                    <Link
                      href={`/projects/${project.slug}`}
                      className="block no-underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
                      aria-current="true"
                    >
                      <ProjectCard
                        project={project}
                        imageSizes="(max-width: 768px) 85vw, 380px"
                      />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className="block w-full text-left rounded-lg focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      aria-label={`Focus ${project.title}`}
                    >
                      <ProjectCard
                        project={project}
                        showReadMore={false}
                        imageSizes="(max-width: 768px) 85vw, 380px"
                        className="pointer-events-none"
                      />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {projects.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              aria-label="Previous project"
              className={cn(
                "absolute left-0 top-1/2 z-20 -translate-y-1/2 rounded-full border bg-background/90 p-2 shadow-md transition-colors hover:bg-muted",
                "disabled:opacity-30 disabled:pointer-events-none",
                isMobile ? "-left-1" : "left-2 md:left-4"
              )}
            >
              <ChevronLeft className="h-6 w-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!canGoNext}
              aria-label="Next project"
              className={cn(
                "absolute right-0 top-1/2 z-20 -translate-y-1/2 rounded-full border bg-background/90 p-2 shadow-md transition-colors hover:bg-muted",
                "disabled:opacity-30 disabled:pointer-events-none",
                isMobile ? "-right-1" : "right-2 md:right-4"
              )}
            >
              <ChevronRight className="h-6 w-6" aria-hidden />
            </button>
          </>
        )}

        {projects.length > 1 && (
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
                onClick={() => setActiveIndex(index)}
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
