"use client"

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
      className="w-full bg-primary text-primary-foreground py-2 overflow-hidden"
      role="marquee"
      aria-live="polite"
      style={{ ["--marquee-duration" as string]: `${duration}s` }}
    >
      <div className="flex animate-marquee-right whitespace-nowrap w-max">
        <span className="inline-block pr-12">{text}</span>
        <span className="inline-block pr-12" aria-hidden="true">
          {text}
        </span>
      </div>
    </div>
  )
}
