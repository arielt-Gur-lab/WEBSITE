"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import {
  deleteUploadedImage,
  updateUploadedImage,
  type UploadedImageRecord,
} from "@/lib/actions/uploaded-images"
import { postImageUpload } from "@/lib/client/upload-image"
import { Copy, Loader2, Pencil, Trash2, Upload } from "lucide-react"

interface PendingFile {
  file: File
  displayName: string
}

function formatBytes(bytes: number | null): string {
  if (bytes == null) return "—"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function defaultNameFromFile(file: File): string {
  const base = file.name.replace(/\.[^.]+$/, "")
  return base.trim() || file.name
}

interface UploadedImagesClientProps {
  initialImages: UploadedImageRecord[]
}

export default function UploadedImagesClient({
  initialImages,
}: UploadedImagesClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [images, setImages] = useState(initialImages)
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [search, setSearch] = useState("")

  const [singleName, setSingleName] = useState("")
  const [singlePendingFile, setSinglePendingFile] = useState<File | null>(null)
  const [singlePreviewUrl, setSinglePreviewUrl] = useState<string | null>(null)
  const [multiCategory, setMultiCategory] = useState("")
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([])
  const [uploading, setUploading] = useState(false)

  const [editImage, setEditImage] = useState<UploadedImageRecord | null>(null)
  const [editName, setEditName] = useState("")
  const [editCategory, setEditCategory] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  const [deleteImage, setDeleteImage] = useState<UploadedImageRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  const singleFileRef = useRef<HTMLInputElement>(null)
  const multiFileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!singlePendingFile) {
      setSinglePreviewUrl(null)
      return
    }
    const objectUrl = URL.createObjectURL(singlePendingFile)
    setSinglePreviewUrl(objectUrl)
    setSingleName(defaultNameFromFile(singlePendingFile))
    return () => URL.revokeObjectURL(objectUrl)
  }, [singlePendingFile])

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const img of images) {
      if (img.category?.trim()) set.add(img.category.trim())
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [images])

  const filteredImages = useMemo(() => {
    const q = search.trim().toLowerCase()
    return images.filter((img) => {
      if (categoryFilter === "uncategorized" && img.category) return false
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "uncategorized" &&
        img.category !== categoryFilter
      ) {
        return false
      }
      if (!q) return true
      const haystack = [
        img.display_name,
        img.file_name,
        img.category,
        img.url,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [images, categoryFilter, search])

  const groupedImages = useMemo(() => {
    const groups = new Map<string, UploadedImageRecord[]>()
    for (const img of filteredImages) {
      const key = img.category?.trim() || "Uncategorized"
      const list = groups.get(key) ?? []
      list.push(img)
      groups.set(key, list)
    }
    return Array.from(groups.entries()).sort(([a], [b]) => {
      if (a === "Uncategorized") return 1
      if (b === "Uncategorized") return -1
      return a.localeCompare(b)
    })
  }, [filteredImages])

  const handleSingleSelect = (fileList: FileList | null) => {
    const file = fileList?.[0]
    if (!file) return
    setSinglePendingFile(file)
  }

  const clearSinglePending = () => {
    setSinglePendingFile(null)
    setSinglePreviewUrl(null)
    if (singleFileRef.current) singleFileRef.current.value = ""
  }

  const handleSingleUpload = async () => {
    if (!singlePendingFile) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", singlePendingFile)
      if (singleName.trim()) formData.append("displayName", singleName.trim())
      const result = await postImageUpload(formData)
      if (result.error || !result.url) {
        toast({
          title: "Upload failed",
          description: result.error ?? "Could not upload image",
          variant: "destructive",
        })
        return
      }
      const uploadedUrl = result.url
      setImages((prev) => [
        {
          id: result.id ?? crypto.randomUUID(),
          path: "",
          url: uploadedUrl,
          file_name: singlePendingFile.name,
          display_name: result.displayName,
          category: null,
          content_type: singlePendingFile.type,
          size_bytes: singlePendingFile.size,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ])
      setSingleName("")
      clearSinglePending()
      router.refresh()
      toast({ title: "Image uploaded" })
    } catch {
      toast({
        title: "Upload failed",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleMultiSelect = (fileList: FileList | null) => {
    if (!fileList?.length) return
    const next = Array.from(fileList).map((file) => ({
      file,
      displayName: defaultNameFromFile(file),
    }))
    setPendingFiles(next)
  }

  const handleMultiUpload = async () => {
    if (pendingFiles.length === 0) return
    if (pendingFiles.length > 1 && !multiCategory.trim()) {
      toast({
        title: "Category required",
        description: "Enter a category name for multi-image uploads.",
        variant: "destructive",
      })
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      for (const item of pendingFiles) {
        formData.append("files", item.file)
      }
      if (multiCategory.trim()) formData.append("category", multiCategory.trim())
      formData.append(
        "displayNames",
        JSON.stringify(pendingFiles.map((item) => item.displayName))
      )

      const result = await postImageUpload(formData)
      if (result.error) {
        toast({
          title: "Upload failed",
          description: result.error,
          variant: "destructive",
        })
        return
      }

      const results = result.results ?? []
      const uploaded = results
        .filter((r) => r.url)
        .map((r, i) => ({
          id: r.id ?? crypto.randomUUID(),
          path: "",
          url: r.url!,
          file_name: pendingFiles[i]?.file.name ?? null,
          display_name: r.displayName,
          category: multiCategory.trim() || null,
          content_type: pendingFiles[i]?.file.type ?? null,
          size_bytes: pendingFiles[i]?.file.size ?? null,
          created_at: new Date().toISOString(),
        }))

      if (uploaded.length > 0) {
        setImages((prev) => [...uploaded, ...prev])
      }
      setPendingFiles([])
      setMultiCategory("")
      if (multiFileRef.current) multiFileRef.current.value = ""
      router.refresh()
      toast({
        title: "Upload complete",
        description: `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded.`,
      })
    } finally {
      setUploading(false)
    }
  }

  const openEdit = (img: UploadedImageRecord) => {
    setEditImage(img)
    setEditName(img.display_name ?? "")
    setEditCategory(img.category ?? "")
  }

  const saveEdit = async () => {
    if (!editImage) return
    setSavingEdit(true)
    try {
      const { error } = await updateUploadedImage(editImage.id, {
        display_name: editName,
        category: editCategory,
      })
      if (error) {
        toast({ title: "Save failed", description: error, variant: "destructive" })
        return
      }
      setImages((prev) =>
        prev.map((img) =>
          img.id === editImage.id
            ? {
                ...img,
                display_name: editName.trim() || null,
                category: editCategory.trim() || null,
              }
            : img
        )
      )
      setEditImage(null)
      toast({ title: "Image updated" })
    } finally {
      setSavingEdit(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteImage) return
    setDeleting(true)
    try {
      const { error } = await deleteUploadedImage(deleteImage.id)
      if (error) {
        toast({ title: "Delete failed", description: error, variant: "destructive" })
        return
      }
      setImages((prev) => prev.filter((img) => img.id !== deleteImage.id))
      setDeleteImage(null)
      toast({ title: "Image deleted" })
    } finally {
      setDeleting(false)
    }
  }

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      toast({ title: "URL copied" })
    } catch {
      toast({
        title: "Copy failed",
        description: "Could not copy URL to clipboard.",
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold mb-2">Uploaded Images</h1>
          <p className="text-muted-foreground">
            Manage images stored in the uploads library. Name images for easier
            discovery and group multi-uploads under a category.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Upload single image</CardTitle>
              <CardDescription>
                Add one image with an optional display name.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="single-name">Image name</Label>
                <Input
                  id="single-name"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="e.g. Team photo 2025"
                  disabled={uploading}
                />
              </div>
              <input
                ref={singleFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                disabled={uploading}
                onChange={(e) => handleSingleSelect(e.target.files)}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => singleFileRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Choose file
                </Button>
                {singlePendingFile && (
                  <Button
                    type="button"
                    disabled={uploading}
                    onClick={() => void handleSingleUpload()}
                  >
                    {uploading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Upload image
                  </Button>
                )}
              </div>
              {singlePendingFile && singlePreviewUrl && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Selected: {singlePendingFile.name} ({formatBytes(singlePendingFile.size)})
                  </p>
                  <div className="relative aspect-video max-w-sm rounded-md overflow-hidden border bg-muted">
                    <img
                      src={singlePreviewUrl}
                      alt="Upload preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upload multiple images</CardTitle>
              <CardDescription>
                Select several files and assign them to one category.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="multi-category">Category name *</Label>
                <Input
                  id="multi-category"
                  value={multiCategory}
                  onChange={(e) => setMultiCategory(e.target.value)}
                  placeholder="e.g. Field trip March 2025"
                  disabled={uploading}
                />
              </div>
              <input
                ref={multiFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className="hidden"
                disabled={uploading}
                onChange={(e) => handleMultiSelect(e.target.files)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                onClick={() => multiFileRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Choose files
              </Button>

              {pendingFiles.length > 0 && (
                <div className="space-y-3 border rounded-md p-3">
                  <p className="text-sm font-medium">
                    {pendingFiles.length} file{pendingFiles.length === 1 ? "" : "s"} selected
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {pendingFiles.map((item, index) => (
                      <div key={`${item.file.name}-${index}`} className="flex gap-2 items-center">
                        <Input
                          value={item.displayName}
                          onChange={(e) => {
                            const value = e.target.value
                            setPendingFiles((prev) =>
                              prev.map((p, i) =>
                                i === index ? { ...p, displayName: value } : p
                              )
                            )
                          }}
                          disabled={uploading}
                        />
                        <span className="text-xs text-muted-foreground shrink-0">
                          {item.file.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Button
                    type="button"
                    disabled={uploading}
                    onClick={() => void handleMultiUpload()}
                  >
                    {uploading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Upload all
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, category, or URL…"
            className="max-w-md"
          />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[220px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              <SelectItem value="uncategorized">Uncategorized</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredImages.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              No uploaded images match your filters.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {groupedImages.map(([group, items]) => (
              <section key={group} className="space-y-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold">{group}</h2>
                  <Badge variant="secondary">{items.length}</Badge>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((img) => (
                    <Card key={img.id} className="overflow-hidden">
                      <div className="relative aspect-video bg-muted">
                        <img
                          src={img.url}
                          alt={img.display_name ?? img.file_name ?? "Uploaded image"}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <CardContent className="p-4 space-y-2">
                        <p className="font-medium truncate">
                          {img.display_name ?? img.file_name ?? "Untitled"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(img.size_bytes)} ·{" "}
                          {new Date(img.created_at).toLocaleDateString()}
                        </p>
                        <div className="flex gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(img)}
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void copyUrl(img.url)}
                          >
                            <Copy className="h-3.5 w-3.5 mr-1" />
                            Copy URL
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteImage(img)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!editImage} onOpenChange={(open) => !open && setEditImage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit image details</DialogTitle>
            <DialogDescription>
              Update the display name and category for this image.
            </DialogDescription>
          </DialogHeader>
          {editImage && (
            <div className="space-y-4">
              <div className="relative aspect-video rounded-md overflow-hidden bg-muted">
                <img
                  src={editImage.url}
                  alt={editImage.display_name ?? "Preview"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <Label htmlFor="edit-name">Image name</Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={savingEdit}
                />
              </div>
              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  placeholder="Optional category"
                  disabled={savingEdit}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditImage(null)}
              disabled={savingEdit}
            >
              Cancel
            </Button>
            <Button type="button" onClick={() => void saveEdit()} disabled={savingEdit}>
              {savingEdit ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteImage}
        onOpenChange={(open) => !open && setDeleteImage(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete image?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the file from storage and the image library. Pages
              already using this URL will show a broken image until updated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault()
                void confirmDelete()
              }}
            >
              {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
