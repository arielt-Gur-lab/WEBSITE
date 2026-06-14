"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Upload } from "lucide-react"
import { uploadImage } from "@/lib/actions/upload"

type ImageSourceType = "url" | "file" | "upload"

export interface ImageDisplaySize {
  width: number | null
  height: number | null
}

interface ImageSourceFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  previewSize?: "sm" | "md" | "lg"
  previewAspect?: "square" | "auto"
  required?: boolean
  showDimensions?: boolean
  displayWidth?: number | null
  displayHeight?: number | null
  onDisplaySizeChange?: (width: number | null, height: number | null) => void
}

const sizeClasses = {
  sm: "h-24 w-24",
  md: "h-32 w-32",
  lg: "h-40 w-auto",
}

type ImageLibraryItem = {
  url: string
  label: string
  source: "public" | "upload"
}

function isUploadStorageUrl(value: string): boolean {
  return value.includes("/storage/v1/object/public/uploads/")
}

function isLibraryImageValue(value: string): boolean {
  return (
    (value.startsWith("/") && !value.startsWith("//")) ||
    isUploadStorageUrl(value)
  )
}

function inferSourceType(value: string): ImageSourceType {
  if (!value) return "url"
  if (isLibraryImageValue(value)) return "file"
  return "url"
}

export function ImageSourceField({
  id,
  label,
  value,
  onChange,
  placeholder = "https://example.com/image.jpg",
  hint,
  previewSize = "md",
  previewAspect = "auto",
  required = false,
  showDimensions = false,
  displayWidth = null,
  displayHeight = null,
  onDisplaySizeChange,
}: ImageSourceFieldProps) {
  const userPickedMode = useRef(false)
  const lastModeRef = useRef<ImageSourceType>(inferSourceType(value))
  const [sourceType, setSourceType] = useState<ImageSourceType>(() => inferSourceType(value))
  const [libraryItems, setLibraryItems] = useState<ImageLibraryItem[]>([])
  const [loadingFiles, setLoadingFiles] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [libraryError, setLibraryError] = useState<string | null>(null)
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const pickMode = (mode: ImageSourceType) => {
    // #region agent log
    fetch('http://127.0.0.1:7807/ingest/310f888c-d8b1-40fc-b565-6f20bb585927',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c09288'},body:JSON.stringify({sessionId:'c09288',runId:'pre-fix',hypothesisId:'H1',location:'components/shared/ImageSourceField.tsx:90',message:'pickMode called',data:{id,label,mode,currentSourceType:sourceType,value,isLibraryValue:isLibraryImageValue(value),userPickedMode:userPickedMode.current},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    userPickedMode.current = true
    setSourceType(mode)
  }

  // Sync mode when parent loads edit data; never override an explicit user choice.
  useEffect(() => {
    const inferred = inferSourceType(value)
    // #region agent log
    fetch('http://127.0.0.1:7807/ingest/310f888c-d8b1-40fc-b565-6f20bb585927',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c09288'},body:JSON.stringify({sessionId:'c09288',runId:'pre-fix',hypothesisId:'H2',location:'components/shared/ImageSourceField.tsx:98',message:'sync effect evaluated',data:{id,label,value,inferred,sourceType,userPickedMode:userPickedMode.current},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    if (userPickedMode.current) return
    setSourceType(inferred)
  }, [value])

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7807/ingest/310f888c-d8b1-40fc-b565-6f20bb585927',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c09288'},body:JSON.stringify({sessionId:'c09288',runId:'pre-fix',hypothesisId:'H3',location:'components/shared/ImageSourceField.tsx:105',message:'sourceType changed',data:{id,label,previous:lastModeRef.current,next:sourceType,value,userPickedMode:userPickedMode.current},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    lastModeRef.current = sourceType
  }, [id, label, sourceType, value])

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7807/ingest/310f888c-d8b1-40fc-b565-6f20bb585927',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c09288'},body:JSON.stringify({sessionId:'c09288',runId:'pre-fix',hypothesisId:'H4',location:'components/shared/ImageSourceField.tsx:112',message:'component mounted',data:{id,label,initialValue:value,initialSourceType:sourceType},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return () => {
      // #region agent log
      fetch('http://127.0.0.1:7807/ingest/310f888c-d8b1-40fc-b565-6f20bb585927',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c09288'},body:JSON.stringify({sessionId:'c09288',runId:'pre-fix',hypothesisId:'H4',location:'components/shared/ImageSourceField.tsx:115',message:'component unmounted',data:{id,label,lastValue:value,lastSourceType:lastModeRef.current},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
    }
  }, [])

  const fetchPublicFilesFallback = useCallback(async (): Promise<ImageLibraryItem[]> => {
    try {
      const res = await fetch("/api/public-files")
      const data = await res.json()
      if (!Array.isArray(data)) return []
      return data.map((url: string) => ({
        url,
        label: url.split("/").pop() ?? url,
        source: "public" as const,
      }))
    } catch {
      return []
    }
  }, [])

  const fetchLibrary = useCallback(async () => {
    setLoadingFiles(true)
    setLibraryError(null)
    try {
      const res = await fetch("/api/image-library")
      if (!res.ok) {
        const publicOnly = await fetchPublicFilesFallback()
        setLibraryItems(publicOnly)
        if (publicOnly.length === 0) {
          setLibraryError(res.status === 401 ? "Not authorized" : "Could not load image library")
        }
        return
      }
      const data = await res.json()
      let items: ImageLibraryItem[] = Array.isArray(data.items) ? data.items : []
      if (!items.some((i) => i.source === "public")) {
        const publicOnly = await fetchPublicFilesFallback()
        items = [...publicOnly, ...items.filter((i) => i.source === "upload")]
      }
      setLibraryItems(items)
    } catch {
      const publicOnly = await fetchPublicFilesFallback()
      setLibraryItems(publicOnly)
      if (publicOnly.length === 0) setLibraryError("Could not load images")
    } finally {
      setLoadingFiles(false)
    }
  }, [fetchPublicFilesFallback])

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7807/ingest/310f888c-d8b1-40fc-b565-6f20bb585927',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c09288'},body:JSON.stringify({sessionId:'c09288',runId:'pre-fix',hypothesisId:'H5',location:'components/shared/ImageSourceField.tsx:149',message:'file mode effect evaluated',data:{id,label,sourceType,willFetch:sourceType==='file',value},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    if (sourceType === "file") fetchLibrary()
  }, [sourceType, fetchLibrary])

  const publicItems = libraryItems.filter((item) => item.source === "public")
  const uploadItems = libraryItems.filter((item) => item.source === "upload")

  const onImageLoad = useCallback(() => {
    const img = imgRef.current
    if (img && img.naturalWidth && img.naturalHeight) {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight })
    } else {
      setNaturalSize(null)
    }
  }, [])

  useEffect(() => {
    if (!value) setNaturalSize(null)
  }, [value])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError(null)
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)
      const result = await uploadImage(formData)

      if (result.error || !result.url) {
        setUploadError(result.error ?? "Upload failed")
        return
      }

      onChange(result.url)
      pickMode("file")
      const fileName = result.url.split("/").pop() ?? "uploaded image"
      setLibraryItems((prev) => {
        if (prev.some((item) => item.url === result.url)) return prev
        return [
          ...prev,
          { url: result.url!, label: fileName, source: "upload" as const },
        ]
      })
      await fetchLibrary()
    } catch {
      setUploadError("Upload failed")
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const previewClass =
    previewAspect === "square"
      ? `${sizeClasses[previewSize]} object-cover`
      : previewSize === "lg"
        ? "h-40 w-auto object-cover"
        : previewSize === "md"
          ? "h-32 w-auto object-cover"
          : "h-24 w-24 object-cover"

  const previewSrc = value

  return (
    <div>
      <Label>{label}{required ? " *" : ""}</Label>
      {hint && (
        <p className="text-xs text-muted-foreground mb-1.5">{hint}</p>
      )}

      <div className="flex flex-wrap gap-2 mt-2 mb-2">
        <Button
          type="button"
          variant={sourceType === "url" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            pickMode("url")
            setUploadError(null)
          }}
        >
          Image URL
        </Button>
        <Button
          type="button"
          variant={sourceType === "file" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            pickMode("file")
            setUploadError(null)
          }}
        >
          From Public Folder
        </Button>
        <Button
          type="button"
          variant={sourceType === "upload" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            pickMode("upload")
            setUploadError(null)
          }}
          disabled={uploading}
        >
          Upload
        </Button>
      </div>

      {sourceType === "file" ? (
        <div className="space-y-2">
          <div className="flex gap-2 items-center">
            <Select
              value={
                value && isLibraryImageValue(value) ? value : undefined
              }
              onValueChange={(v) => onChange(v)}
              disabled={loadingFiles}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingFiles ? "Loading…" : "Select an image file"} />
              </SelectTrigger>
              <SelectContent>
                {publicItems.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>Public folder</SelectLabel>
                    {publicItems.map((item) => (
                      <SelectItem key={item.url} value={item.url}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {uploadItems.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>Uploaded images</SelectLabel>
                    {uploadItems.map((item) => (
                      <SelectItem key={item.url} value={item.url}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {publicItems.length === 0 && uploadItems.length === 0 && !loadingFiles && (
                  <div className="px-2 py-3 text-sm text-muted-foreground text-center">
                    No images found
                  </div>
                )}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={fetchLibrary}
              disabled={loadingFiles}
              title="Refresh list"
            >
              <Loader2 className={`h-4 w-4 ${loadingFiles ? "animate-spin" : ""}`} />
            </Button>
          </div>
          {libraryError && (
            <p className="text-xs text-destructive">{libraryError}</p>
          )}
        </div>
      ) : sourceType === "upload" ? (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            id={`${id}-upload`}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileUpload}
            disabled={uploading}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Choose file to upload
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, WebP, or GIF. Max 5 MB.
          </p>
          {uploadError && (
            <p className="text-xs text-destructive">{uploadError}</p>
          )}
        </div>
      ) : (
        <Input
          id={id}
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
        />
      )}

      {previewSrc && (
        <div className="mt-2 space-y-2">
          {showDimensions && naturalSize && (
            <p className="text-xs text-muted-foreground">
              Natural dimensions: {naturalSize.width} × {naturalSize.height} px
            </p>
          )}
          {showDimensions && onDisplaySizeChange && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor={`${id}-display-width`} className="text-xs">Display width (px)</Label>
                <Input
                  id={`${id}-display-width`}
                  type="number"
                  min={1}
                  placeholder={naturalSize ? String(naturalSize.width) : "auto"}
                  value={displayWidth ?? ""}
                  onChange={(e) => {
                    const v = e.target.value
                    const n = v === "" ? null : parseInt(v, 10)
                    onDisplaySizeChange(Number.isNaN(n) ? null : n, displayHeight ?? null)
                  }}
                />
              </div>
              <div>
                <Label htmlFor={`${id}-display-height`} className="text-xs">Display height (px)</Label>
                <Input
                  id={`${id}-display-height`}
                  type="number"
                  min={1}
                  placeholder={naturalSize ? String(naturalSize.height) : "auto"}
                  value={displayHeight ?? ""}
                  onChange={(e) => {
                    const v = e.target.value
                    const n = v === "" ? null : parseInt(v, 10)
                    onDisplaySizeChange(displayWidth ?? null, Number.isNaN(n) ? null : n)
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground col-span-2">
                Leave empty to use natural size.
              </p>
            </div>
          )}
          <img
            ref={showDimensions ? imgRef : undefined}
            src={previewSrc}
            alt="Preview"
            className={`${previewClass} rounded-md border border-border`}
            style={
              showDimensions && (displayWidth != null || displayHeight != null)
                ? {
                    width: displayWidth ?? undefined,
                    height: displayHeight ?? undefined,
                    objectFit: "cover",
                  }
                : undefined
            }
            onLoad={showDimensions ? onImageLoad : undefined}
            onError={(e) => {
              e.currentTarget.style.display = "none"
              if (showDimensions) setNaturalSize(null)
            }}
          />
        </div>
      )}
    </div>
  )
}
