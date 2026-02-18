"use client"

import { useState, useEffect } from "react"
import { Accessibility, Type, Contrast, Move } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "accessibility-preferences"

type FontSize = "default" | "large" | "xlarge"
type PreferenceState = "off" | "on"

interface Preferences {
  fontSize: FontSize
  highContrast: PreferenceState
  reduceMotion: PreferenceState
}

const defaultPrefs: Preferences = {
  fontSize: "default",
  highContrast: "off",
  reduceMotion: "off",
}

function loadPreferences(): Preferences {
  if (typeof window === "undefined") return defaultPrefs
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return { ...defaultPrefs, ...JSON.parse(stored) }
    }
  } catch {
    // ignore
  }
  return defaultPrefs
}

function savePreferences(prefs: Preferences) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // ignore
  }
}

function applyPreferences(prefs: Preferences) {
  const root = document.documentElement
  const body = document.body

  root.classList.remove("font-size-large", "font-size-xlarge", "high-contrast")
  if (prefs.fontSize === "large") root.classList.add("font-size-large")
  if (prefs.fontSize === "xlarge") root.classList.add("font-size-xlarge")
  if (prefs.highContrast === "on") root.classList.add("high-contrast")

  body.classList.remove("reduce-motion")
  if (prefs.reduceMotion === "on") body.classList.add("reduce-motion")
}

export default function AccessibilityToolbar() {
  const [open, setOpen] = useState(false)
  const [prefs, setPrefs] = useState<Preferences>(defaultPrefs)

  useEffect(() => {
    const loaded = loadPreferences()
    setPrefs(loaded)
    applyPreferences(loaded)
  }, [])

  const updatePref = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    const next = { ...prefs, [key]: value }
    setPrefs(next)
    savePreferences(next)
    applyPreferences(next)
  }

  const toggleFontSize = () => {
    const order: FontSize[] = ["default", "large", "xlarge"]
    const idx = order.indexOf(prefs.fontSize)
    const next = order[(idx + 1) % order.length]
    updatePref("fontSize", next)
  }

  const toggleHighContrast = () => {
    updatePref("highContrast", prefs.highContrast === "on" ? "off" : "on")
  }

  const toggleReduceMotion = () => {
    updatePref("reduceMotion", prefs.reduceMotion === "on" ? "off" : "on")
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="Accessibility options"
          className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4 shadow-lg"
        >
          <div className="flex items-center justify-between border-b pb-2">
            <span className="font-semibold">Accessibility</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility menu"
            >
              ×
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={toggleFontSize}
              className="flex items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-muted"
              aria-pressed={prefs.fontSize !== "default"}
              aria-label={`Font size: ${prefs.fontSize}. Click to cycle.`}
            >
              <Type className="h-4 w-4 shrink-0" aria-hidden />
              <span>Text size: {prefs.fontSize === "default" ? "Default" : prefs.fontSize === "large" ? "Large" : "Extra large"}</span>
            </button>

            <button
              type="button"
              onClick={toggleHighContrast}
              className={cn(
                "flex items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-muted",
                prefs.highContrast === "on" && "bg-primary/10 font-medium"
              )}
              aria-pressed={prefs.highContrast === "on"}
              aria-label={`High contrast: ${prefs.highContrast}`}
            >
              <Contrast className="h-4 w-4 shrink-0" aria-hidden />
              <span>High contrast</span>
            </button>

            <button
              type="button"
              onClick={toggleReduceMotion}
              className={cn(
                "flex items-center gap-3 rounded px-3 py-2 text-left text-sm hover:bg-muted",
                prefs.reduceMotion === "on" && "bg-primary/10 font-medium"
              )}
              aria-pressed={prefs.reduceMotion === "on"}
              aria-label={`Reduce motion: ${prefs.reduceMotion}`}
            >
              <Move className="h-4 w-4 shrink-0" aria-hidden />
              <span>Reduce motion</span>
            </button>
          </div>
        </div>
      )}

      <Button
        variant="default"
        size="icon"
        onClick={() => setOpen(!open)}
        className="h-12 w-12 rounded-full shadow-lg"
        aria-label={open ? "Close accessibility options" : "Open accessibility options"}
        aria-expanded={open}
      >
        <Accessibility className="h-6 w-6" aria-hidden />
      </Button>
    </div>
  )
}
