"use client"

import { useEffect, useRef, useState } from "react"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { useReduceMotion } from "@/lib/use-reduce-motion"
import { stripTiptapBlockSyntax } from "@/lib/tiptap-formats"

const DEFAULT_TITLE = "Advancing Plant Health Through Science"
const DEFAULT_DESCRIPTION =
  "Our lab focuses on understanding plant-pathogen interactions, developing rapid diagnostic tools, and creating sustainable disease management strategies."

interface HeroSectionProps {
  heroTitle?: string
  heroDescription?: string
  heroButton1Label?: string
  heroButton1Href?: string
  heroButton2Label?: string
  heroButton2Href?: string
}

export default function HeroSection({
  heroTitle = DEFAULT_TITLE,
  heroDescription = DEFAULT_DESCRIPTION,
  heroButton1Label = "Our Research",
  heroButton1Href = "/projects",
  heroButton2Label = "Publications",
  heroButton2Href = "/publications",
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduceMotion = useReduceMotion()
  const [typedText, setTypedText] = useState("")
  const rawTitle = stripTiptapBlockSyntax(heroTitle || DEFAULT_TITLE)
  const fullText = rawTitle.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/`([^`]+)`/g, "$1").trim()
  const [showCursor, setShowCursor] = useState(true)

  // Typing animation for title (plain text only - markdown rendered after)
  useEffect(() => {
    if (reduceMotion) return
    if (typedText.length < fullText.length) {
      const timeout = setTimeout(() => {
        setTypedText(fullText.slice(0, typedText.length + 1))
      }, 80)
      return () => clearTimeout(timeout)
    } else {
      setTimeout(() => setShowCursor(false), 500)
    }
  }, [typedText, fullText, reduceMotion])

  // Skip typing animation when reduce motion is enabled
  useEffect(() => {
    if (reduceMotion) {
      setTypedText(fullText)
      setShowCursor(false)
    }
  }, [reduceMotion, fullText])

  // Finish animation immediately when user scrolls (Task 2)
  useEffect(() => {
    const onScroll = () => {
      if (typedText.length < fullText.length) {
        setTypedText(fullText)
        setShowCursor(false)
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [fullText, typedText.length])

  // With reduce motion on, skip playback and freeze on the final frame
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const freezeOnLastFrame = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(0, video.duration - 0.05)
      }
      video.pause()
    }

    if (reduceMotion) {
      if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
        freezeOnLastFrame()
      } else {
        video.addEventListener("loadedmetadata", freezeOnLastFrame, { once: true })
        return () => video.removeEventListener("loadedmetadata", freezeOnLastFrame)
      }
    } else {
      video.play().catch(() => {})
    }
  }, [reduceMotion])

  const isComplete = reduceMotion || typedText.length >= fullText.length

  return (
    <section
      className="relative h-[500px] md:h-[600px] overflow-hidden"
      aria-label="Hero section"
    >
      {/* Video background - plays once, freezes on last frame when done */}
      <video
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden
      >
        <source src="https://gitlab.com/rel-public/gurlab/-/raw/main/public/Hero_main.mp4" type="video/mp4" />
      </video>
      {/* Dark Overlay for Text Readability */}
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" />

      {/* Hero Content */}
      <div className="relative container mx-auto px-4 h-full flex items-center">
        <div className="max-w-3xl">
          {/* Title - MarkdownContent for formatted display (Task 1), typing animation with scroll-to-finish (Task 2) */}
          <div className="min-h-[200px] md:min-h-[280px] mb-6">
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight [&_.markdown-content]:text-inherit [&_.markdown-content_*]:text-inherit">
              {isComplete ? (
                <MarkdownContent inline className="[&_*]:text-inherit [&_strong]:font-bold">
                  {heroTitle || DEFAULT_TITLE}
                </MarkdownContent>
              ) : (
                <>
                  {typedText}
                  {showCursor && <span className="animate-pulse">|</span>}
                </>
              )}
            </h1>
          </div>

          {/* Description - MarkdownContent for formatted display */}
          <div
            className={`min-h-[100px] md:min-h-[120px] text-xl md:text-2xl text-white/90 mb-8 transition-opacity duration-500 [&_.markdown-content]:text-white/90 [&_.markdown-content_p]:text-white/90 [&_.markdown-content_p]:mb-2 [&_.markdown-content_p:last-child]:mb-0 ${
              isComplete ? "opacity-100" : "opacity-0"
            }`}
          >
            <MarkdownContent className="text-inherit [&_p]:text-inherit [&_*]:text-inherit">
              {heroDescription || ""}
            </MarkdownContent>
          </div>

          {/* Buttons - editable via admin (Task 3) */}
          <div
            className={`flex flex-wrap gap-4 transition-opacity duration-500 delay-300 ${
              isComplete ? "opacity-100" : "opacity-0"
            }`}
          >
            <a
              href={heroButton1Href}
              className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors"
              aria-label={heroButton1Label}
            >
              {heroButton1Label}
            </a>
            <a
              href={heroButton2Href}
              className="inline-flex items-center justify-center rounded-md bg-white/10 backdrop-blur-sm text-white border border-white/30 px-8 py-3 text-sm font-medium shadow-sm hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 transition-colors"
              aria-label={heroButton2Label}
            >
              {heroButton2Label}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
