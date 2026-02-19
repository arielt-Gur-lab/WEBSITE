"use client"

interface AnnouncementBannerProps {
  text: string
}

export default function AnnouncementBanner({ text }: AnnouncementBannerProps) {
  return (
    <div
      className="w-full bg-primary text-primary-foreground py-2 overflow-hidden"
      role="marquee"
      aria-live="polite"
    >
      <div className="flex animate-marquee whitespace-nowrap">
        <span className="inline-block px-4">{text}</span>
        <span className="inline-block px-4">{text}</span>
      </div>
    </div>
  )
}
