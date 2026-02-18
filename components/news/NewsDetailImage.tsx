"use client"

import { useState } from "react"

interface NewsDetailImageProps {
  src: string
  alt: string
}

/**
 * Renders the news image. When the image fails to load (e.g. hotlink blocked),
 * shows the URL and a link to open it instead of broken image + alt text.
 */
export default function NewsDetailImage({ src, alt }: NewsDetailImageProps) {
  const [error, setError] = useState(false)

  if (error) {
    return (
      <div className="text-center text-sm text-muted-foreground py-6 space-y-3 rounded-xl border border-dashed border-border bg-muted/30 px-4">
        <p className="font-medium">התמונה לא נטענה (השרת כנראה חוסם הטמעה)</p>
        <p className="text-xs break-all">{src}</p>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-primary hover:underline"
        >
          פתח קישור בטאב חדש
        </a>
        <p className="text-xs max-w-md mx-auto pt-1">
          מומלץ: להעלות את התמונה לתיקייה public באתר ולהזין כתובת מקומית (למשל /שם-הקובץ.jpg).
        </p>
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className="max-w-full h-auto rounded-xl"
      referrerPolicy="no-referrer"
      loading="eager"
      decoding="async"
      onError={() => setError(true)}
    />
  )
}
