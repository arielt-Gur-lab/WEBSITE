"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { updateSiteSetting } from "@/lib/actions/site-settings"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import { Loader2, Lock, Unlock } from "lucide-react"
import {
  COLOR_VARS,
  COLOR_CATEGORIES,
  DEFAULT_LIGHT,
  DEFAULT_DARK,
  EMPTY_PALETTE,
  getColorVar,
  type ColorPaletteData,
  type ColorVarKey,
  hslToHex,
  hexToHsl,
} from "@/lib/utils/color-palette"

const MAX_HISTORY = 5

interface ColorPaletteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  colorPaletteJson?: string
}

function parsePalette(json?: string): ColorPaletteData {
  if (!json?.trim()) return EMPTY_PALETTE
  try {
    const parsed = JSON.parse(json) as ColorPaletteData
    return {
      overrides: {
        light: { ...EMPTY_PALETTE.overrides.light, ...parsed.overrides?.light },
        dark: { ...EMPTY_PALETTE.overrides.dark, ...parsed.overrides?.dark },
      },
      history: {
        light: { ...EMPTY_PALETTE.history.light, ...parsed.history?.light },
        dark: { ...EMPTY_PALETTE.history.dark, ...parsed.history?.dark },
      },
    }
  } catch {
    return EMPTY_PALETTE
  }
}

function getEffectiveValue(
  key: ColorVarKey,
  mode: "light" | "dark",
  palette: ColorPaletteData
): string {
  const override =
    mode === "light" ? palette.overrides.light[key] : palette.overrides.dark[key]
  if (override) return override
  return mode === "light" ? DEFAULT_LIGHT[key] : DEFAULT_DARK[key]
}

export function ColorPaletteDialog({
  open,
  onOpenChange,
  colorPaletteJson,
}: ColorPaletteDialogProps) {
  const [palette, setPalette] = useState<ColorPaletteData>(EMPTY_PALETTE)
  const initialPaletteRef = useRef<ColorPaletteData>(EMPTY_PALETTE)
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"light" | "dark">("light")
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) {
      const parsed = parsePalette(colorPaletteJson)
      setPalette(parsed)
      initialPaletteRef.current = parsed
      setUnlocked({})
    }
  }, [open, colorPaletteJson])

  const toggleUnlock = (key: ColorVarKey) => {
    setUnlocked((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleColorChange = (key: ColorVarKey, hex: string) => {
    const newHsl = hexToHsl(hex)
    const mode = activeTab
    setPalette((prev) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [mode]: { ...(mode === "light" ? prev.overrides.light : prev.overrides.dark), [key]: newHsl },
      },
    }))
  }

  const handleHistoryClick = (key: ColorVarKey, hsl: string) => {
    handleColorChange(key, hslToHex(hsl))
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const initial = initialPaletteRef.current
      const updatedHistory = { light: { ...palette.history.light }, dark: { ...palette.history.dark } }
      for (const { key } of COLOR_VARS) {
        for (const mode of ["light", "dark"] as const) {
          const current = getEffectiveValue(key, mode, palette)
          const initialVal = getEffectiveValue(key, mode, initial)
          if (current !== initialVal) {
            const arr = (updatedHistory[mode][key] ?? []).filter((v) => v !== initialVal)
            updatedHistory[mode][key] = [initialVal, ...arr].slice(0, MAX_HISTORY)
          }
        }
      }
      const toSave: ColorPaletteData = {
        ...palette,
        history: updatedHistory,
      }
      const res = await updateSiteSetting("color_palette", JSON.stringify(toSave))
      if (res?.error) {
        toast({ variant: "destructive", title: "Error", description: res.error })
        return
      }
      toast({ title: "Color palette updated!" })
      onOpenChange(false)
      router.refresh()
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Color Palette</DialogTitle>
          <DialogDescription>
            Edit site colors grouped by role. Unlock each color to enable editing. Last 5
            chosen colors per variable are saved as history on Save.
          </DialogDescription>
        </DialogHeader>
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "light" | "dark")}
          className="flex-1 overflow-hidden flex flex-col min-h-0"
        >
          <TabsList>
            <TabsTrigger value="light">Light mode</TabsTrigger>
            <TabsTrigger value="dark">Dark mode</TabsTrigger>
          </TabsList>
          <TabsContent value="light" className="flex-1 overflow-y-auto mt-4 min-h-0">
            <ColorGrid
              mode="light"
              palette={palette}
              unlocked={unlocked}
              onToggleUnlock={toggleUnlock}
              onColorChange={handleColorChange}
              onHistoryClick={handleHistoryClick}
            />
          </TabsContent>
          <TabsContent value="dark" className="flex-1 overflow-y-auto mt-4 min-h-0">
            <ColorGrid
              mode="dark"
              palette={palette}
              unlocked={unlocked}
              onToggleUnlock={toggleUnlock}
              onColorChange={handleColorChange}
              onHistoryClick={handleHistoryClick}
            />
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface ColorGridProps {
  mode: "light" | "dark"
  palette: ColorPaletteData
  unlocked: Record<string, boolean>
  onToggleUnlock: (key: ColorVarKey) => void
  onColorChange: (key: ColorVarKey, hex: string) => void
  onHistoryClick: (key: ColorVarKey, hsl: string) => void
}

function ColorGrid({
  mode,
  palette,
  unlocked,
  onToggleUnlock,
  onColorChange,
  onHistoryClick,
}: ColorGridProps) {
  return (
    <div className="space-y-6 pb-4">
      {COLOR_CATEGORIES.map((category) => (
        <section key={category.id} className="space-y-3">
          <div className="border-b pb-2">
            <h3 className="text-sm font-semibold">{category.label}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{category.description}</p>
          </div>
          <div className="space-y-3">
            {category.keys.map((key) => {
              const { label, description } = getColorVar(key)
              const isUnlocked = unlocked[key]
              const value = getEffectiveValue(key, mode, palette)
              const history = (mode === "light" ? palette.history.light : palette.history.dark)[
                key
              ] ?? []

              return (
                <div
                  key={key}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 h-8 w-8"
                    onClick={() => onToggleUnlock(key)}
                    aria-label={isUnlocked ? `Lock ${label}` : `Unlock ${label}`}
                  >
                    {isUnlocked ? (
                      <Unlock className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </Button>
                  <div className="w-40 shrink-0 min-w-0">
                    <Label className="text-sm font-medium">{label}</Label>
                    <p className="text-xs text-muted-foreground truncate" title={description}>
                      {description}
                    </p>
                  </div>
                  <input
                    type="color"
                    value={hslToHex(value)}
                    onChange={(e) => onColorChange(key, e.target.value)}
                    disabled={!isUnlocked}
                    className="h-9 w-14 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 rounded border shrink-0"
                    aria-label={`${label} color`}
                  />
                  <div className="flex gap-1 flex-1 flex-wrap">
                    {history.slice(0, MAX_HISTORY).map((hsl, i) => (
                      <button
                        key={`${key}-${i}`}
                        type="button"
                        className="h-7 w-7 rounded border border-border shrink-0 hover:ring-2 hover:ring-primary"
                        style={{ backgroundColor: `hsl(${hsl.replace(/ /g, ", ")})` }}
                        onClick={() => isUnlocked && onHistoryClick(key, hsl)}
                        aria-label={`Apply ${label} history color ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
