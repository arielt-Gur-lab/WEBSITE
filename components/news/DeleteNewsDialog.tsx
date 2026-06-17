"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { deleteNewsItem } from "@/lib/actions/news"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface DeleteNewsDialogProps {
  newsItemId: string
  newsItemTitle: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function DeleteNewsDialog({
  newsItemId,
  newsItemTitle,
  open,
  onOpenChange,
}: DeleteNewsDialogProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleDelete = async () => {
    setLoading(true)

    try {
      const result = await deleteNewsItem(newsItemId)

      if (result.error) {
        throw new Error(result.error)
      }

      if (result.pending) {
        toast({
          title: "Submitted for admin approval",
          description: result.message ?? "An admin must approve this deletion.",
        })
        onOpenChange(false)
        router.refresh()
        return
      }

      toast({
        title: "News item deleted",
        description: "The news item has been permanently removed.",
      })

      onOpenChange(false)
      router.refresh()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting news item",
        description: error.message || "Failed to delete news item.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the news item:
            <span className="font-medium block mt-2 text-foreground">
              "{newsItemTitle}"
            </span>
            <span className="block mt-2">
              This action cannot be undone.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              handleDelete()
            }}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
