"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MarkdownEditor } from "@/components/shared/MarkdownEditor"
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
import { Loader2, Plus, Trash2, Layout, BookOpen } from "lucide-react"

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
              <MarkdownEditor
                id="announcement_text"
                value={value}
                onChange={setValue}
                placeholder="e.g. Lab symposium next week. All welcome!"
                minHeight="100px"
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

interface EditRecentPublicationsCountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: string
}

export function EditRecentPublicationsCountDialog({
  open,
  onOpenChange,
  initialValue,
}: EditRecentPublicationsCountDialogProps) {
  const [value, setValue] = useState(initialValue)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) setValue(initialValue)
  }, [open, initialValue])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const num = parseInt(value, 10)
    if (isNaN(num) || num < 1 || num > 20) {
      toast({
        variant: "destructive",
        title: "Invalid value",
        description: "Enter a number between 1 and 20",
      })
      return
    }
    setLoading(true)
    try {
      const result = await updateSiteSetting("home_recent_publications_count", String(num))
      if (result?.error) throw new Error(result.error)
      toast({ title: "Recent publications count updated!" })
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
            <DialogTitle>Edit Recent Publications Count</DialogTitle>
            <DialogDescription>
              How many recent publications to show on the homepage (1–20).
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="home_recent_publications_count">Number of publications</Label>
            <Input
              id="home_recent_publications_count"
              type="number"
              min={1}
              max={20}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="5"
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
  heroButton1Label: string
  heroButton1Href: string
  heroButton2Label: string
  heroButton2Href: string
}

export function EditMainPageTextDialog({
  open,
  onOpenChange,
  heroTitle,
  heroDescription,
  heroButton1Label,
  heroButton1Href,
  heroButton2Label,
  heroButton2Href,
}: EditMainPageTextDialogProps) {
  const [title, setTitle] = useState(heroTitle)
  const [description, setDescription] = useState(heroDescription)
  const [btn1Label, setBtn1Label] = useState(heroButton1Label)
  const [btn1Href, setBtn1Href] = useState(heroButton1Href)
  const [btn2Label, setBtn2Label] = useState(heroButton2Label)
  const [btn2Href, setBtn2Href] = useState(heroButton2Href)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setTitle(heroTitle)
      setDescription(heroDescription)
      setBtn1Label(heroButton1Label)
      setBtn1Href(heroButton1Href)
      setBtn2Label(heroButton2Label)
      setBtn2Href(heroButton2Href)
    }
  }, [open, heroTitle, heroDescription, heroButton1Label, heroButton1Href, heroButton2Label, heroButton2Href])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSiteSetting("hero_title", title)
      await updateSiteSetting("hero_description", description)
      await updateSiteSetting("hero_button_1_label", btn1Label)
      await updateSiteSetting("hero_button_1_href", btn1Href)
      await updateSiteSetting("hero_button_2_label", btn2Label)
      await updateSiteSetting("hero_button_2_href", btn2Href)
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
              <Label htmlFor="hero_title">Headline (markdown supported: **bold**, *italic*)</Label>
              <MarkdownEditor
                id="hero_title"
                value={title}
                onChange={setTitle}
                placeholder="Advancing Plant Health Through Science"
                minHeight="60px"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="hero_description">Description</Label>
              <MarkdownEditor
                id="hero_description"
                value={description}
                onChange={setDescription}
                placeholder="Our lab focuses on..."
                minHeight="120px"
                className="mt-2"
              />
            </div>
            <div className="border-t pt-4 space-y-4">
              <Label>Hero Buttons</Label>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="hero_btn1_label" className="text-xs text-muted-foreground">Button 1</Label>
                  <Input
                    id="hero_btn1_label"
                    value={btn1Label}
                    onChange={(e) => setBtn1Label(e.target.value)}
                    placeholder="Our Research"
                  />
                  <Input
                    id="hero_btn1_href"
                    value={btn1Href}
                    onChange={(e) => setBtn1Href(e.target.value)}
                    placeholder="/research"
                    className="text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hero_btn2_label" className="text-xs text-muted-foreground">Button 2</Label>
                  <Input
                    id="hero_btn2_label"
                    value={btn2Label}
                    onChange={(e) => setBtn2Label(e.target.value)}
                    placeholder="Publications"
                  />
                  <Input
                    id="hero_btn2_href"
                    value={btn2Href}
                    onChange={(e) => setBtn2Href(e.target.value)}
                    placeholder="/publications"
                    className="text-sm"
                  />
                </div>
              </div>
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
              <MarkdownEditor
                value={why}
                onChange={setWhy}
                minHeight="150px"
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
                      <MarkdownEditor
                        value={op.text}
                        onChange={(v) => updateOpening(i, "text", v)}
                        placeholder="Position description..."
                        minHeight="100px"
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
              <MarkdownEditor
                value={beforeApply}
                onChange={setBeforeApply}
                minHeight="150px"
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
