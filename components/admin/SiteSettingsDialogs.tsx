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
import { Loader2 } from "lucide-react"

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

interface EditJoinUsPageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: string
}

export function EditJoinUsPageDialog({
  open,
  onOpenChange,
  initialValue,
}: EditJoinUsPageDialogProps) {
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
      const result = await updateSiteSetting("join_page_content", value)
      if (result?.error) throw new Error(result.error)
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
              Main content for the Join Our Team page. Use Markdown for formatting (## for headings, **bold**, etc.).
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="join_page_content">Page content (Markdown)</Label>
            <Textarea
              id="join_page_content"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={16}
              className="mt-2 font-mono text-sm"
              placeholder="## Why Join Our Lab?..."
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
