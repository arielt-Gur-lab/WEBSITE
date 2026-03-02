/**
 * Color palette utilities for admin color editor.
 * Stores HSL values without hsl() wrapper (e.g. "49 39% 44%").
 */

export const COLOR_VARS = [
  { key: "background", label: "Background", description: "Page background" },
  { key: "foreground", label: "Foreground", description: "Main body text, links" },
  { key: "card", label: "Card", description: "Card and panel backgrounds" },
  { key: "card-foreground", label: "Card Foreground", description: "Text inside cards" },
  { key: "popover", label: "Popover", description: "Dropdown and popover backgrounds" },
  { key: "popover-foreground", label: "Popover Foreground", description: "Text in dropdowns" },
  { key: "primary", label: "Primary", description: "Main brand color - buttons, hero, links" },
  { key: "primary-dark", label: "Primary Dark", description: "Darker shade for gradients (e.g. timeline)" },
  { key: "primary-foreground", label: "Primary Foreground", description: "Text on primary-colored elements (buttons)" },
  { key: "secondary", label: "Secondary", description: "Secondary background areas" },
  { key: "secondary-foreground", label: "Secondary Foreground", description: "Text on secondary areas" },
  { key: "muted", label: "Muted", description: "Muted background (subtle sections)" },
  { key: "muted-foreground", label: "Muted Foreground", description: "Secondary text, descriptions, labels" },
  { key: "accent", label: "Accent", description: "Hover and focus highlights" },
  { key: "accent-foreground", label: "Accent Foreground", description: "Text on accent areas" },
  { key: "destructive", label: "Destructive", description: "Delete buttons, errors" },
  { key: "destructive-foreground", label: "Destructive Foreground", description: "Text on destructive buttons" },
  { key: "border", label: "Border", description: "All borders" },
  { key: "input", label: "Input", description: "Input field borders" },
  { key: "ring", label: "Ring", description: "Focus ring outline" },
] as const

export const COLOR_CATEGORIES = [
  {
    id: "primary",
    label: "Primary / Brand",
    description: "Main site color for buttons, hero section, links",
    keys: ["primary", "primary-dark", "primary-foreground"] as const,
  },
  {
    id: "page-cards",
    label: "Page & Cards",
    description: "General background and main text, cards",
    keys: ["background", "foreground", "card", "card-foreground"] as const,
  },
  {
    id: "popovers",
    label: "Popovers & Menus",
    description: "Dropdown menus, dialogs",
    keys: ["popover", "popover-foreground"] as const,
  },
  {
    id: "secondary",
    label: "Secondary Areas",
    description: "Secondary backgrounds, muted text, hover states",
    keys: ["secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground"] as const,
  },
  {
    id: "destructive",
    label: "Destructive",
    description: "Delete buttons, error states",
    keys: ["destructive", "destructive-foreground"] as const,
  },
  {
    id: "borders",
    label: "Borders & Inputs",
    description: "Borders, form fields, focus ring",
    keys: ["border", "input", "ring"] as const,
  },
] as const

export type ColorVarKey = (typeof COLOR_VARS)[number]["key"]

export function getColorVar(key: ColorVarKey): (typeof COLOR_VARS)[number] {
  return COLOR_VARS.find((c) => c.key === key)!
}

export const DEFAULT_LIGHT: Record<ColorVarKey, string> = {
  background: "0 0% 100%",
  foreground: "45 35% 20%",
  card: "0 0% 100%",
  "card-foreground": "45 35% 20%",
  popover: "0 0% 100%",
  "popover-foreground": "45 35% 20%",
  primary: "49 39% 44%",
  "primary-dark": "49 39% 30%",
  "primary-foreground": "48 96% 98%",
  secondary: "48 30% 85%",
  "secondary-foreground": "49 39% 30%",
  muted: "45 20% 94%",
  "muted-foreground": "45 15% 45%",
  accent: "48 35% 75%",
  "accent-foreground": "49 39% 25%",
  destructive: "0 84.2% 60.2%",
  "destructive-foreground": "210 40% 98%",
  border: "45 20% 50%",
  input: "45 20% 88%",
  ring: "49 39% 44%",
}

export const DEFAULT_DARK: Record<ColorVarKey, string> = {
  background: "45 25% 8%",
  foreground: "48 30% 92%",
  card: "45 20% 12%",
  "card-foreground": "48 30% 92%",
  popover: "45 20% 12%",
  "popover-foreground": "48 30% 92%",
  primary: "49 50% 55%",
  "primary-dark": "49 40% 38%",
  "primary-foreground": "45 25% 8%",
  secondary: "48 20% 22%",
  "secondary-foreground": "48 30% 90%",
  muted: "45 15% 18%",
  "muted-foreground": "45 15% 60%",
  accent: "48 25% 30%",
  "accent-foreground": "48 30% 92%",
  destructive: "0 62.8% 30.6%",
  "destructive-foreground": "210 40% 98%",
  border: "45 15% 14%",
  input: "45 15% 20%",
  ring: "49 50% 55%",
}

export interface ColorPaletteData {
  overrides: {
    light: Partial<Record<ColorVarKey, string>>
    dark: Partial<Record<ColorVarKey, string>>
  }
  history: {
    light: Partial<Record<ColorVarKey, string[]>>
    dark: Partial<Record<ColorVarKey, string[]>>
  }
}

export const EMPTY_PALETTE: ColorPaletteData = {
  overrides: { light: {}, dark: {} },
  history: { light: {}, dark: {} },
}

/** Parse HSL string "H S% L%" to { h, s, l } */
function parseHsl(hsl: string): { h: number; s: number; l: number } | null {
  const m = hsl.match(/^(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/)
  if (!m) return null
  return {
    h: Number(m[1]) / 360,
    s: Number(m[2]) / 100,
    l: Number(m[3]) / 100,
  }
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  let r: number, g: number, b: number
  if (s === 0) {
    r = g = b = l
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hueToRgb(p, q, h + 1 / 3)
    g = hueToRgb(p, q, h)
    b = hueToRgb(p, q, h - 1 / 3)
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

function hueToRgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1
  if (t > 1) t -= 1
  if (t < 1 / 6) return p + (q - p) * 6 * t
  if (t < 1 / 2) return q
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
  return p
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      default:
        h = ((r - g) / d + 4) / 6
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

/** Convert HSL string "H S% L%" to hex */
export function hslToHex(hsl: string): string {
  const parsed = parseHsl(hsl)
  if (!parsed) return "#9b9443"
  const { r, g, b } = hslToRgb(parsed.h, parsed.s, parsed.l)
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const h = x.toString(16)
        return h.length === 1 ? "0" + h : h
      })
      .join("")
  )
}

/** Convert hex to HSL string "H S% L%" */
export function hexToHsl(hex: string): string {
  const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i)
  if (!m) return "49 39% 44%"
  const r = parseInt(m[1], 16)
  const g = parseInt(m[2], 16)
  const b = parseInt(m[3], 16)
  const { h, s, l } = rgbToHsl(r, g, b)
  return `${h} ${s}% ${l}%`
}
