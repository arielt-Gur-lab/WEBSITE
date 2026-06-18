"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import RecentPublicationCard from "./RecentPublicationCard"

const RETURN_BLINK_KEY = "home_view_more_blink"

interface Pub {
  id: string
  title: string
  authors: string[]
  abstract: string | null
  year: number
}

export default function RecentPublicationsSection({ publications }: { publications: Pub[] }) {
  const pathname = usePathname()
  const [blinkViewMore, setBlinkViewMore] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const prevExpandedIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (pathname === "/") {
      const shouldBlink = sessionStorage.getItem(RETURN_BLINK_KEY) === "1"
      if (shouldBlink) {
        sessionStorage.removeItem(RETURN_BLINK_KEY)
      }
      setBlinkViewMore(true)
    } else {
      sessionStorage.setItem(RETURN_BLINK_KEY, "1")
    }
  }, [pathname])

  // When a card is opened, scroll it into view after expand animation so bounding rect is correct
  useEffect(() => {
    if (expandedId && expandedId !== prevExpandedIdRef.current) {
      prevExpandedIdRef.current = expandedId
      const t = setTimeout(() => {
        const el = document.getElementById(`pub-card-${expandedId}`)
        if (el) {
          const headerOffset = 140
          const elTop = el.getBoundingClientRect().top + window.scrollY
          window.scrollTo({ top: elTop - headerOffset, behavior: "smooth" })
        }
      }, 350)
      return () => clearTimeout(t)
    } else if (!expandedId) {
      prevExpandedIdRef.current = null
    }
  }, [expandedId])

  if (publications.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">No publications available yet.</p>
    )
  }

  return (
    <>
      <div className="flex justify-between items-center mb-8 -ml-2 md:-ml-4">
        <div>
          <h2 className="font-serif text-3xl font-bold mb-2">Recent Publications</h2>
          <p className="text-muted-foreground">Latest research findings and discoveries</p>
        </div>
        <Button
          variant="outline"
          asChild
          className={blinkViewMore ? "blink-soft" : ""}
        >
          <Link href="/publications">View All</Link>
        </Button>
      </div>
      <div className="relative overflow-visible">
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-full opacity-30"
          style={{
            background:
              "linear-gradient(to bottom, hsl(var(--primary)), hsl(var(--primary-dark)))",
          }}
        />
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-full animate-pulse"
          style={{
            background:
              "linear-gradient(to bottom, hsl(var(--primary) / 0.5), hsl(var(--primary-dark) / 0.67))",
          }}
        />
        <div className="pl-6 space-y-0 overflow-x-clip">
          {publications.map((pub) => (
            <div
              key={pub.id}
              id={`pub-card-${pub.id}`}
              className="relative flex items-center gap-3 py-6 scroll-mt-24"
            >
              <div
                className="absolute top-1/2 -translate-y-1/2 w-0 z-10"
                style={{ left: "2px" }}
              >
                <div
                  className="w-5 h-5 rounded-full border-4 border-background shadow-lg -translate-x-1/2"
                  style={{
                    background:
                      "linear-gradient(to bottom right, hsl(var(--primary)), hsl(var(--primary-dark)))",
                  }}
                />
              </div>
              <div className="pl-6 flex-shrink-0">
                <span className="text-xs font-bold text-primary whitespace-nowrap px-2 py-0.5 rounded-md bg-primary/15 border border-primary/30">
                  {pub.year}
                </span>
              </div>
              <RecentPublicationCard
                id={pub.id}
                title={pub.title}
                authors={pub.authors}
                abstract={pub.abstract}
                isExpanded={expandedId === pub.id}
                onToggle={
                  pub.abstract?.trim()
                    ? () => setExpandedId((prev) => (prev === pub.id ? null : pub.id))
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
