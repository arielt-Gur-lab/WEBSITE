"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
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

  useEffect(() => {
    if (pathname === "/") {
      const shouldBlink = sessionStorage.getItem(RETURN_BLINK_KEY) === "1"
      if (shouldBlink) {
        sessionStorage.removeItem(RETURN_BLINK_KEY)
        setBlinkViewMore(true)
        const t = setTimeout(() => setBlinkViewMore(false), 1500)
        return () => clearTimeout(t)
      }
    } else {
      sessionStorage.setItem(RETURN_BLINK_KEY, "1")
    }
  }, [pathname])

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
          className={
            blinkViewMore
              ? "animate-pulse ring-2 ring-primary ring-offset-2"
              : ""
          }
        >
          <Link href="/publications">View All</Link>
        </Button>
      </div>
      <div className="relative">
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-full opacity-30"
          style={{
            background:
              "linear-gradient(to bottom, hsl(var(--primary)), #9b9443, #7a7635)",
          }}
        />
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-full animate-pulse"
          style={{
            background:
              "linear-gradient(to bottom, hsl(var(--primary) / 0.5), #9b9443aa, #7a7635aa)",
          }}
        />
        <div className="pl-6 space-y-0">
          {publications.map((pub) => (
            <div key={pub.id} className="relative flex items-center gap-3 py-4">
              <div
                className="absolute top-1/2 -translate-y-1/2 w-0 z-10"
                style={{ left: "2px" }}
              >
                <div
                  className="w-5 h-5 rounded-full border-4 border-background shadow-lg -translate-x-1/2"
                  style={{
                    background:
                      "linear-gradient(to bottom right, hsl(var(--primary)), #9b9443)",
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
              />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
