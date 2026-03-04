"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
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
import { Loader2 } from "lucide-react"

const DEFAULT_THEME_BORDER = "#16a34a"
const DEFAULT_PROJECT_BORDER = "#2563eb"

interface NetworkBordersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  themeBorderColor?: string
  projectBorderColor?: string
}

export function NetworkBordersDialog({
  open,
  onOpenChange,
  themeBorderColor = DEFAULT_THEME_BORDER,
  projectBorderColor = DEFAULT_PROJECT_BORDER,
}: NetworkBordersDialogProps) {
  const [themeColor, setThemeColor] = useState(themeBorderColor)
  const [projectColor, setProjectColor] = useState(projectBorderColor)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setThemeColor(themeBorderColor || DEFAULT_THEME_BORDER)
      setProjectColor(projectBorderColor || DEFAULT_PROJECT_BORDER)
    }
  }, [open, themeBorderColor, projectBorderColor])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSiteSetting("network_theme_border_color", themeColor)
      await updateSiteSetting("network_project_border_color", projectColor)
      toast({ title: "Network border colors updated." })
      router.refresh()
      onOpenChange(false)
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: String(e) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Network graph borders</DialogTitle>
          <DialogDescription>
            Set border colors for theme and project circles on the projects network view.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="theme-border">Theme circles border</Label>
            <div className="flex items-center gap-2">
              <Input
                id="theme-border"
                type="color"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="h-9 w-14 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="project-border">Project circles border</Label>
            <div className="flex items-center gap-2">
              <Input
                id="project-border"
                type="color"
                value={projectColor}
                onChange={(e) => setProjectColor(e.target.value)}
                className="h-9 w-14 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={projectColor}
                onChange={(e) => setProjectColor(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
