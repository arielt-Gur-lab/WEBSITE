"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Download, Upload, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface ExportButtonProps {
  onExport: () => Promise<{ data?: string; error?: string } | string>
  label?: string
  filename?: string
  disabled?: boolean
}

export function ExportButton({
  onExport,
  label = "Export",
  filename = "export.json",
  disabled = false,
}: ExportButtonProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleClick = async () => {
    setLoading(true)
    try {
      const result = await onExport()
      const err = typeof result === "object" && result && "error" in result ? (result as { error?: string }).error : null
      if (err) {
        toast({
          title: "Export failed",
          description: err,
          variant: "destructive",
        })
        return
      }
      const json = typeof result === "string" ? result : (result as { data?: string })?.data ?? ""
      const blob = new Blob([json], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      toast({
        title: "Export successful",
        description: `Downloaded ${filename}`,
      })
    } catch (err) {
      toast({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
      ) : (
        <Download className="h-4 w-4 mr-1" />
      )}
      {label}
    </Button>
  )
}

interface ImportButtonProps {
  onImport: (json: string) => Promise<{ error?: string }>
  label?: string
  acceptedTypes?: string
  disabled?: boolean
  confirmMessage?: string
}

export function ImportButton({
  onImport,
  label = "Import",
  acceptedTypes = ".json,application/json",
  disabled = false,
  confirmMessage = "This will replace all existing data. Continue?",
}: ImportButtonProps) {
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    if (!confirm(confirmMessage)) return

    setLoading(true)
    try {
      const text = await file.text()
      const result = await onImport(text)
      if (result.error) {
        toast({
          title: "Import failed",
          description: result.error,
          variant: "destructive",
        })
        return
      }
      toast({
        title: "Import successful",
        description: "Data has been loaded.",
      })
      router.refresh()
    } catch (err) {
      toast({
        title: "Import failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes}
        className="hidden"
        onChange={handleFileChange}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || loading}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
        ) : (
          <Upload className="h-4 w-4 mr-1" />
        )}
        {label}
      </Button>
    </>
  )
}
