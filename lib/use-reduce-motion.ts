"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "accessibility-preferences"

function readReduceMotionPreference(): boolean {
  if (typeof window === "undefined") return false

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const prefs = JSON.parse(stored) as { reduceMotion?: string }
      if (prefs.reduceMotion === "on") return true
    }
  } catch {
    // ignore
  }

  return document.body.classList.contains("reduce-motion")
}

export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(() => readReduceMotionPreference())

  useEffect(() => {
    setReduceMotion(readReduceMotionPreference())

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduceMotion(readReduceMotionPreference())

    mediaQuery.addEventListener("change", sync)

    const observer = new MutationObserver(sync)
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] })

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) sync()
    }
    window.addEventListener("storage", onStorage)

    return () => {
      mediaQuery.removeEventListener("change", sync)
      observer.disconnect()
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  return reduceMotion
}
