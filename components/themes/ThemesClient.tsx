"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2 } from "lucide-react"
import ThemeDialog from "@/components/themes/ThemeDialog"
import DeleteThemeDialog from "@/components/themes/DeleteThemeDialog"
import { SortableAdminList, SortableDragHandle } from "@/components/admin/SortableAdminList"
import { updateThemeOrder } from "@/lib/actions/themes"
import { useToast } from "@/components/ui/use-toast"

interface Theme {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  order?: number
  created_at: string
  updated_at: string
}

interface ThemesClientProps {
  initialThemes: Theme[]
}

export default function ThemesClient({ initialThemes }: ThemesClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [themes, setThemes] = useState(initialThemes)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTheme, setEditTheme] = useState<Theme | null>(null)
  const [deleteTheme, setDeleteTheme] = useState<Theme | null>(null)

  const initialOrderKey = initialThemes.map((t) => t.id).join(",")
  useEffect(() => {
    setThemes(initialThemes)
  }, [initialOrderKey])

  const handleReorder = async (reordered: Theme[]) => {
    const previous = themes
    setThemes(reordered)
    const updates = reordered.map((t, i) => ({ id: t.id, order: i }))
    const res = await updateThemeOrder(updates)
    if (res.error) {
      setThemes(previous)
      toast({ variant: "destructive", title: "Error reordering", description: res.error })
    } else {
      router.refresh()
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Research Areas</h1>
            <p className="text-muted-foreground">
              Manage research areas and focus areas
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Theme
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Themes ({themes.length})</CardTitle>
            <CardDescription>
              Themes are used to categorize projects and publications
            </CardDescription>
          </CardHeader>
          <CardContent>
            {themes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No themes yet.</p>
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Theme
                </Button>
              </div>
            ) : (
              <SortableAdminList items={themes} onReorder={handleReorder}>
                {(theme, { dragHandleProps, isDragging }) => (
                  <div
                    className={`border rounded-lg p-4 hover:bg-muted/50 transition-colors ${isDragging ? "opacity-50" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2 shrink-0">
                        <SortableDragHandle dragHandleProps={dragHandleProps} />
                      </div>
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        {/* Image first */}
                        {theme.icon && (
                          theme.icon.startsWith('http') || theme.icon.startsWith('/') ? (
                            <div className="flex-shrink-0 w-12 h-12 rounded-lg border border-border overflow-hidden bg-muted flex items-center justify-center">
                              <img 
                                src={theme.icon} 
                                alt={theme.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          ) : (
                            <div className="flex-shrink-0 w-12 h-12 rounded-lg border border-border bg-muted flex items-center justify-center text-2xl">
                              {theme.icon}
                            </div>
                          )
                        )}
                        {/* Context to the right of image */}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium mb-1">{theme.name}</h3>
                          {theme.description && (
                            <p className="text-sm text-muted-foreground mb-2">
                              {theme.description}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Slug: <code className="bg-muted px-1 py-0.5 rounded">{theme.slug}</code>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditTheme(theme)}
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTheme(theme)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </SortableAdminList>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Dialog */}
      <ThemeDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {/* Edit Dialog */}
      <ThemeDialog
        theme={editTheme}
        open={!!editTheme}
        onOpenChange={(open) => !open && setEditTheme(null)}
      />

      {/* Delete Dialog */}
      {deleteTheme && (
        <DeleteThemeDialog
          themeId={deleteTheme.id}
          themeName={deleteTheme.name}
          open={!!deleteTheme}
          onOpenChange={(open) => !open && setDeleteTheme(null)}
        />
      )}
    </>
  )
}
