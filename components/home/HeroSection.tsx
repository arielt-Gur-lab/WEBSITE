"use client"

import { useEffect, useState } from "react"

const DEFAULT_TITLE = "Advancing Plant Health Through Science"
const DEFAULT_DESCRIPTION =
  "Our lab focuses on understanding plant-pathogen interactions, developing rapid diagnostic tools, and creating sustainable disease management strategies."

interface HeroSectionProps {
  heroTitle?: string
  heroDescription?: string
}

export default function HeroSection({
  heroTitle = DEFAULT_TITLE,
  heroDescription = DEFAULT_DESCRIPTION,
}: HeroSectionProps) {
  const [typedText, setTypedText] = useState("")
  const fullText = heroTitle || DEFAULT_TITLE
  const [showCursor, setShowCursor] = useState(true)

  useEffect(() => {
    if (typedText.length < fullText.length) {
      const timeout = setTimeout(() => {
        setTypedText(fullText.slice(0, typedText.length + 1))
      }, 80) // 80ms per character
      return () => clearTimeout(timeout)
    } else {
      // Hide cursor after typing is complete
      setTimeout(() => setShowCursor(false), 500)
    }
  }, [typedText])

  return (
    <section 
      className="relative h-[500px] md:h-[600px] overflow-hidden" 
      aria-label="Hero section"
    >
      {/* Video background - plays once, freezes on last frame when done */}
      <video
        autoPlay
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden
      >
        <source src="https://gitlab.com/rel-public/gurlab/-/raw/master/public/hero_main.mp4" type="video/mp4" />
      </video>
      {/* Dark Overlay for Text Readability */}
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
      
      {/* Hero Content */}
      <div className="relative container mx-auto px-4 h-full flex items-center">
        <div className="max-w-3xl">
          {/* Fixed height container to prevent jumping */}
          <div className="min-h-[200px] md:min-h-[280px]">
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-white leading-tight">
              {typedText}
              {showCursor && <span className="animate-pulse">|</span>}
            </h1>
          </div>
          
          {/* Description with fixed min-height */}
          <div className="min-h-[100px] md:min-h-[120px]">
            <p 
              className={`text-xl md:text-2xl text-white/90 mb-8 transition-opacity duration-500 ${
                typedText.length === fullText.length ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {heroDescription}
            </p>
          </div>
          
          {/* Buttons with fixed spacing */}
          <div 
            className={`flex flex-wrap gap-4 transition-opacity duration-500 delay-300 ${
              typedText.length === fullText.length ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <a 
              href="/research"
              className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors"
              aria-label="View our research"
            >
              Our Research
            </a>
            <a
              href="/publications"
              className="inline-flex items-center justify-center rounded-md bg-white/10 backdrop-blur-sm text-white border border-white/30 px-8 py-3 text-sm font-medium shadow-sm hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 transition-colors"
              aria-label="View our publications"
            >
              Publications
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
