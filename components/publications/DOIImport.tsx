"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Check, AlertCircle } from "lucide-react"
import { savePublicationFromDOI } from "@/lib/actions/publications"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"

interface DOIMetadata {
  title: string
  authors: string[]
  journal: string
  year: number
  volume?: string
  pages?: string
  abstract?: string
  doi: string
}

interface DOIImportProps {
  onImport?: (metadata: DOIMetadata) => void
}

export default function DOIImport({ onImport }: DOIImportProps) {
  const [doi, setDoi] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [metadata, setMetadata] = useState<DOIMetadata | null>(null)
  const [saved, setSaved] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleFetch = async () => {
    if (!doi.trim()) {
      setError("Please enter a DOI")
      return
    }

    setLoading(true)
    setError(null)
    setMetadata(null)
    setSaved(false)

    try {
      const response = await fetch(`/api/doi?doi=${encodeURIComponent(doi)}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to fetch DOI metadata")
      }

      const data = await response.json()
      setMetadata(data)
    } catch (err: any) {
      setError(err.message || "Failed to fetch DOI metadata")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!metadata) return

    setLoading(true)
    setError(null)

    try {
      // Call server action to save to database
      const result = await savePublicationFromDOI(metadata)

      if (result.error) {
        throw new Error(result.error)
      }

      // Success!
      setSaved(true)
      
      // Show success toast
      toast({
        title: "Publication saved!",
        description: `"${metadata.title}" has been added to your publications.`,
      })
      
      // Call parent callback if provided
      if (onImport) {
        onImport(metadata)
      }

      // Reset and refresh after 1.5 seconds
      setTimeout(() => {
        setDoi("")
        setMetadata(null)
        setSaved(false)
        router.refresh() // Refresh to show new publication in list
      }, 1500)
    } catch (err: any) {
      setError(err.message || "Failed to save publication")
      setSaved(false)
      
      // Show error toast
      toast({
        variant: "destructive",
        title: "Error saving publication",
        description: err.message || "Failed to save publication. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setDoi("")
    setMetadata(null)
    setError(null)
    setSaved(false)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Import Publication by DOI</CardTitle>
          <CardDescription>
            Enter a DOI to automatically fetch publication metadata from Crossref
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="doi-input">DOI</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="doi-input"
                  type="text"
                  placeholder="10.1038/nature12373"
                  value={doi}
                  onChange={(e) => setDoi(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
                  disabled={loading || saved}
                />
                <Button
                  onClick={handleFetch}
                  disabled={loading || !doi.trim() || saved}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Fetching...
                    </>
                  ) : (
                    'Fetch Metadata'
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Example: 10.1038/nature12373 or https://doi.org/10.1038/nature12373
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-4 bg-destructive/10 text-destructive rounded-md">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {metadata && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Publication Preview</CardTitle>
                <CardDescription>Review before saving</CardDescription>
              </div>
              {saved && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Check className="h-4 w-4" />
                  Saved!
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">Title</Label>
              <p className="font-medium">{metadata.title}</p>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Authors</Label>
              <p>{metadata.authors.join(', ')}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Journal</Label>
                <p>{metadata.journal}</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Year</Label>
                <p>{metadata.year}</p>
              </div>
            </div>

            {(metadata.volume || metadata.pages) && (
              <div className="grid grid-cols-2 gap-4">
                {metadata.volume && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Volume</Label>
                    <p>{metadata.volume}</p>
                  </div>
                )}
                {metadata.pages && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Pages</Label>
                    <p>{metadata.pages}</p>
                  </div>
                )}
              </div>
            )}

            {metadata.abstract && (
              <div>
                <Label className="text-xs text-muted-foreground">Abstract</Label>
                <p className="text-sm text-muted-foreground">
                  {metadata.abstract.length > 300
                    ? metadata.abstract.slice(0, 300) + '...'
                    : metadata.abstract}
                </p>
              </div>
            )}

            <div>
              <Label className="text-xs text-muted-foreground">DOI</Label>
              <p className="text-sm">
                <a
                  href={`https://doi.org/${metadata.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {metadata.doi}
                </a>
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} disabled={saved}>
                {saved ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Saved
                  </>
                ) : (
                  'Save Publication'
                )}
              </Button>
              <Button variant="outline" onClick={handleReset} disabled={saved}>
                Start Over
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
