"use client"

import { useEffect } from "react"
import type { ColorPaletteData } from "@/lib/utils/color-palette"

interface ColorPaletteProviderProps {
  colorPaletteJson?: string
}

function parsePalette(json?: string): ColorPaletteData | null {
  if (!json?.trim()) return null
  try {
    return JSON.parse(json) as ColorPaletteData
  } catch {
    return null
  }
}

function applyPalette(root: HTMLElement, palette: ColorPaletteData | null) {
  if (!palette?.overrides) return

  // Clear any previously applied palette overrides
  clearPalette(root, palette)

  if (root.classList.contains("high-contrast")) return

  const isDark = root.classList.contains("dark")
  const overrides = isDark ? palette.overrides.dark : palette.overrides.light
  if (!overrides) return

  for (const [key, value] of Object.entries(overrides)) {
    if (value) root.style.setProperty(`--${key}`, value)
  }
}

function clearPalette(root: HTMLElement, palette: ColorPaletteData | null) {
  if (!palette?.overrides) return
  for (const k of Object.keys(palette.overrides.light)) root.style.removeProperty(`--${k}`)
  for (const k of Object.keys(palette.overrides.dark)) root.style.removeProperty(`--${k}`)
}

/**
 * Applies color palette overrides from site_settings to document.documentElement.
 * Does NOT apply when html has high-contrast class (per plan decision).
 */
export default function ColorPaletteProvider({ colorPaletteJson }: ColorPaletteProviderProps) {
  useEffect(() => {
    const root = document.documentElement
    const palette = parsePalette(colorPaletteJson)

    const run = () => applyPalette(root, palette)
    run()

    const observer = new MutationObserver(() => run())
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      observer.disconnect()
      clearPalette(root, palette)
    }
  }, [colorPaletteJson])

  return null
}
