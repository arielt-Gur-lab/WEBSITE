"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

const RETURN_BLINK_KEY = "home_view_more_blink"

/** Sets flag when user navigates away from home, so View All can blink on return */
export default function HomeReturnTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (pathname !== "/") {
      sessionStorage.setItem(RETURN_BLINK_KEY, "1")
    }
  }, [pathname])

  return null
}
