"use client"

import { useState } from "react"
import { MarkdownContent } from "@/components/shared/MarkdownContent"

interface Opening {
  title: string
  text: string
  requirements: string
  startDate: string
}

interface OpeningCardsProps {
  openings: Opening[]
}

export default function OpeningCards({ openings }: OpeningCardsProps) {
  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <div className="space-y-2">
      {openings.map((op, i) => (
        <div
          key={i}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
          className={`
            border rounded-lg overflow-hidden transition-all duration-200 ease-out
            ${hovered === i ? "ring-2 ring-primary/50 shadow-md" : "hover:border-muted-foreground/30"}
          `}
        >
          <div
            className={`
              transition-all duration-200 ease-out
              ${hovered === i ? "p-4" : "px-4 py-2"}
            `}
          >
            <div className="font-semibold text-foreground">{op.title}</div>
            {hovered === i ? (
              <div className="mt-4 space-y-3 animate-in fade-in duration-200">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <MarkdownContent>{op.text}</MarkdownContent>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {op.requirements && (
                    <p>
                      <strong className="text-foreground">Requirements:</strong> {op.requirements}
                    </p>
                  )}
                  {op.startDate && (
                    <p>
                      <strong className="text-foreground">Start date:</strong> {op.startDate}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground truncate mt-0.5">
                {op.startDate && <span>{op.startDate}</span>}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
