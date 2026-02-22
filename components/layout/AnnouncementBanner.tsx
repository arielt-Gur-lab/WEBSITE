"use client"

import { MarkdownContent } from "@/components/shared/MarkdownContent"

interface AnnouncementBannerProps {
  text: string
}

// Base duration (s) + ~0.12s per character for readable scroll speed
function getMarqueeDuration(text: string): number {
  const len = text.length
  const base = 15
  const perChar = 0.12
  return Math.max(20, Math.min(90, base + len * perChar))
}

export default function AnnouncementBanner({ text }: AnnouncementBannerProps) {
  const duration = getMarqueeDuration(text)

  return (
    <div
      className="w-full bg-primary text-primary-foreground py-2 overflow-hidden [&_.markdown-content]:text-primary-foreground [&_.markdown-content_a]:text-primary-foreground [&_.markdown-content_a]:underline"
      role="marquee"
      aria-live="polite"
      style={{ ["--marquee-duration" as string]: `${duration}s` }}
    >
      <div className="flex animate-marquee-right whitespace-nowrap items-center -translate-y-1" style={{ width: "max-content" }}>
        <span className="inline-block pr-[100vw] [&>*]:inline">
          <MarkdownContent inline>{text}</MarkdownContent>
        </span>
        <span className="inline-block pr-[100vw] [&>*]:inline" aria-hidden="true">
          <MarkdownContent inline>{text}</MarkdownContent>
        </span>
      </div>
    </div>
  )
}
