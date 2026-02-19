"use client"

import { useEffect, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

const CHECK_INTERVAL_MS = 60_000

export function SessionExpiryChecker() {
  const router = useRouter()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/session-check")
        const { valid } = await res.json()
        if (!valid) {
          const supabase = createClient()
          await supabase.auth.signOut()
          router.push("/auth/login?expired=1")
          router.refresh()
        }
      } catch {
        // Ignore network errors; middleware will handle on next navigation
      }
    }

    intervalRef.current = setInterval(checkSession, CHECK_INTERVAL_MS)
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [router])

  return null
}
