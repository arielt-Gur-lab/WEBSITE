"use client"

import { useState, useEffect } from "react"
import { ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const toggle = () => {
      setVisible(window.scrollY > 200)
    }
    toggle()
    window.addEventListener("scroll", toggle, { passive: true })
    return () => window.removeEventListener("scroll", toggle)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (!visible) return null

  return (
    <Button
      size="icon"
      variant="default"
      className="fixed bottom-8 left-8 z-[100] h-7 w-7 rounded-full shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 border border-primary-foreground/20"
      onClick={scrollToTop}
      aria-label="Scroll to top"
    >
      <ArrowUp className="h-3.5 w-3.5" />
    </Button>
  )
}
