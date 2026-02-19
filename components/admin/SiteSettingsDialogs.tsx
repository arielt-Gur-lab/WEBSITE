"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { updateSiteSetting, type SiteSettingKey } from "@/lib/actions/site-settings"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Trash2, Layout } from "lucide-react"

interface EditAnnouncementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  enabled: boolean
  text: string
}

export function EditAnnouncementDialog({
  open,
  onOpenChange,
  enabled,
  text,
}: EditAnnouncementDialogProps) {
  const [isEnabled, setIsEnabled] = useState(enabled)
  const [value, setValue] = useState(text)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setIsEnabled(enabled)
      setValue(text)
    }
  }, [open, enabled, text])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSiteSetting("announcement_enabled", isEnabled ? "true" : "false")
      await updateSiteSetting("announcement_text", value)
      toast({ title: "Announcement updated!" })
      onOpenChange(false)
      router.refresh()
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Announcement Banner</DialogTitle>
            <DialogDescription>
              A scrolling message shown below the nav on all pages. Enable and edit the text.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="announcement_enabled"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <Label
                htmlFor="announcement_enabled"
                className="text-sm font-medium leading-none cursor-pointer"
              >
                Show announcement banner
              </Label>
            </div>
            <div>
              <Label htmlFor="announcement_text">Message text</Label>
              <Textarea
                id="announcement_text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="e.g. Lab symposium next week. All welcome!"
                rows={4}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface EditNavbarSeparatorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  enabled: boolean
}

export function EditNavbarSeparatorDialog({
  open,
  onOpenChange,
  enabled,
}: EditNavbarSeparatorDialogProps) {
  const [isEnabled, setIsEnabled] = useState(enabled)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) setIsEnabled(enabled)
  }, [open, enabled])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSiteSetting("navbar_leaf_separator_enabled", isEnabled ? "true" : "false")
      toast({ title: "Navbar separator updated!" })
      onOpenChange(false)
      router.refresh()
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Navbar Separator</DialogTitle>
            <DialogDescription>
              Show or hide the leaf-row image below the navigation bar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="navbar_leaf_separator_enabled"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <Label
                htmlFor="navbar_leaf_separator_enabled"
                className="text-sm font-medium leading-none cursor-pointer"
              >
                Show leaf-row separator below navbar
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface EditContactEmailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: string
}

export function EditContactEmailDialog({
  open,
  onOpenChange,
  initialValue,
}: EditContactEmailDialogProps) {
  const [value, setValue] = useState(initialValue)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) setValue(initialValue)
  }, [open, initialValue])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const result = await updateSiteSetting("contact_email", value)
      if (result?.error) throw new Error(result.error)
      toast({ title: "Contact email updated!" })
      onOpenChange(false)
      router.refresh()
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Contact Email</DialogTitle>
            <DialogDescription>
              This email is used on the Join Us page, Contact page, and footer.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="contact_email">Email</Label>
            <Input
              id="contact_email"
              type="email"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="contact@example.org"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface EditMainPageTextDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  heroTitle: string
  heroDescription: string
}

export function EditMainPageTextDialog({
  open,
  onOpenChange,
  heroTitle,
  heroDescription,
}: EditMainPageTextDialogProps) {
  const [title, setTitle] = useState(heroTitle)
  const [description, setDescription] = useState(heroDescription)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setTitle(heroTitle)
      setDescription(heroDescription)
    }
  }, [open, heroTitle, heroDescription])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSiteSetting("hero_title", title)
      await updateSiteSetting("hero_description", description)
      toast({ title: "Main page text updated!" })
      onOpenChange(false)
      router.refresh()
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Main Page Text</DialogTitle>
            <DialogDescription>
              The hero headline and description shown on the homepage.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="hero_title">Headline</Label>
              <Input
                id="hero_title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Advancing Plant Health Through Science"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="hero_description">Description</Label>
              <Textarea
                id="hero_description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Our lab focuses on..."
                rows={4}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export interface JoinOpening {
  title: string
  text: string
  requirements: string
  startDate: string
}

interface EditJoinUsPageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  joinWhy: string
  joinOpenings: JoinOpening[]
  joinOpeningsEnabled: boolean
  joinBeforeApply: string
}

const DEFAULT_OPENING: JoinOpening = {
  title: "",
  text: "",
  requirements: "",
  startDate: "",
}

export function EditJoinUsPageDialog({
  open,
  onOpenChange,
  joinWhy,
  joinOpenings,
  joinOpeningsEnabled,
  joinBeforeApply,
}: EditJoinUsPageDialogProps) {
  const [why, setWhy] = useState(joinWhy)
  const [openings, setOpenings] = useState<JoinOpening[]>(joinOpenings)
  const [openingsEnabled, setOpeningsEnabled] = useState(joinOpeningsEnabled)
  const [beforeApply, setBeforeApply] = useState(joinBeforeApply)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setWhy(joinWhy)
      setOpenings(joinOpenings)
      setOpeningsEnabled(joinOpeningsEnabled)
      setBeforeApply(joinBeforeApply)
    }
  }, [open, joinWhy, joinOpenings, joinOpeningsEnabled, joinBeforeApply])

  const addOpening = () => setOpenings([...openings, { ...DEFAULT_OPENING }])
  const removeOpening = (i: number) => setOpenings(openings.filter((_, idx) => idx !== i))
  const updateOpening = (i: number, field: keyof JoinOpening, value: string) => {
    const next = [...openings]
    next[i] = { ...next[i], [field]: value }
    setOpenings(next)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSiteSetting("join_why", why)
      await updateSiteSetting("join_openings", JSON.stringify(openings))
      await updateSiteSetting("join_openings_enabled", openingsEnabled ? "true" : "false")
      await updateSiteSetting("join_before_apply", beforeApply)
      toast({ title: "Join Us page updated!" })
      onOpenChange(false)
      router.refresh()
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Join Us Page</DialogTitle>
            <DialogDescription>
              Edit the Why Join Our Lab text, Current Openings cards, and the section before Apply/Inquire.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div>
              <Label>Why Join Our Lab</Label>
              <Textarea
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                rows={5}
                className="mt-2"
                placeholder="Describe your lab environment and opportunities..."
              />
            </div>

            <div>
              <div className="flex items-center space-x-2 mb-2">
                <input
                  type="checkbox"
                  id="join_openings_enabled"
                  checked={openingsEnabled}
                  onChange={(e) => setOpeningsEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-input"
                />
                <Label htmlFor="join_openings_enabled" className="cursor-pointer">
                  Show Current Openings section on Join page
                </Label>
              </div>
              <div className="flex items-center justify-between mb-2">
                <Label>Current Openings</Label>
                <Button type="button" variant="outline" size="sm" onClick={addOpening}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add card
                </Button>
              </div>
              <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2">
                {openings.map((op, i) => (
                  <div key={i} className="border rounded-lg p-4 space-y-3 bg-muted/30">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">Opening {i + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOpening(i)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div>
                      <Label className="text-xs">Title</Label>
                      <Input
                        value={op.title}
                        onChange={(e) => updateOpening(i, "title", e.target.value)}
                        placeholder="e.g. PhD Student Position"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Description</Label>
                      <Textarea
                        value={op.text}
                        onChange={(e) => updateOpening(i, "text", e.target.value)}
                        placeholder="Position description..."
                        rows={3}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Requirements</Label>
                      <Input
                        value={op.requirements}
                        onChange={(e) => updateOpening(i, "requirements", e.target.value)}
                        placeholder="e.g. MSc in Plant Pathology..."
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Start date</Label>
                      <Input
                        value={op.startDate}
                        onChange={(e) => updateOpening(i, "startDate", e.target.value)}
                        placeholder="e.g. Fall 2026 or Flexible"
                        className="mt-1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Before Apply / Inquire</Label>
              <Textarea
                value={beforeApply}
                onChange={(e) => setBeforeApply(e.target.value)}
                rows={5}
                className="mt-2"
                placeholder="Text before the Apply or Inquire section..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
