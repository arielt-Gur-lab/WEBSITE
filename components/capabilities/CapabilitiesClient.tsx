"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportCapabilities, importCapabilities } from "@/lib/actions/export-import"
import CapabilityDialog from "@/components/capabilities/CapabilityDialog"
import DeleteCapabilityDialog from "@/components/capabilities/DeleteCapabilityDialog"
import { toggleCapabilityVisibility } from "@/lib/actions/capabilities"

interface Capability {
  id: string
  slug?: string
  name: string
  description: string | null
  image_url: string | null
  hidden?: boolean
  created_at: string
  updated_at: string
}

interface CapabilitiesClientProps {
  initialCapabilities: Capability[]
}

export default function CapabilitiesClient({ initialCapabilities }: CapabilitiesClientProps) {
  const router = useRouter()
  const [createOpen, setCreateOpen] = useState(false)
  const [editCapability, setEditCapability] = useState<Capability | null>(null)
  const [deleteCapability, setDeleteCapability] = useState<Capability | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const handleToggleVisibility = async (capability: Capability) => {
    setTogglingId(capability.id)
    const res = await toggleCapabilityVisibility(capability.id)
    setTogglingId(null)
    if (!res.error) router.refresh()
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Capabilities & Methods</h1>
            <p className="text-muted-foreground">
              Manage lab techniques, equipment, and methods
            </p>
          </div>
          <div className="flex gap-2">
            <ExportButton
              onExport={exportCapabilities}
              label="Export"
              filename={`capabilities-${new Date().toISOString().slice(0, 10)}.json`}
            />
            <ImportButton
              onImport={importCapabilities}
              label="Import"
              confirmMessage="This will replace all capabilities. Continue?"
            />
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Capability
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Capabilities ({initialCapabilities.length})</CardTitle>
            <CardDescription>
              Lab capabilities available for research and analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            {initialCapabilities.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No capabilities yet.</p>
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Capability
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {initialCapabilities.map((capability) => (
                  <div
                    key={capability.id}
                    className={`border rounded-lg p-4 hover:bg-muted/50 transition-colors ${capability.hidden ? "opacity-60" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{capability.name}</h3>
                          {capability.hidden && (
                            <Badge variant="secondary">Hidden</Badge>
                          )}
                        </div>
                        {capability.description && (
                          <p className="text-sm text-muted-foreground">
                            {capability.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleVisibility(capability)}
                          disabled={!!togglingId}
                          title={capability.hidden ? "Show on site" : "Hide from site"}
                        >
                          {capability.hidden ? (
                            <Eye className="h-4 w-4 mr-1" />
                          ) : (
                            <EyeOff className="h-4 w-4 mr-1" />
                          )}
                          {capability.hidden ? "Show" : "Hide"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditCapability(capability)}
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteCapability(capability)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Dialog */}
      <CapabilityDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {/* Edit Dialog */}
      <CapabilityDialog
        capability={editCapability}
        open={!!editCapability}
        onOpenChange={(open) => !open && setEditCapability(null)}
      />

      {/* Delete Dialog */}
      {deleteCapability && (
        <DeleteCapabilityDialog
          capabilityId={deleteCapability.id}
          capabilityName={deleteCapability.name}
          open={!!deleteCapability}
          onOpenChange={(open) => !open && setDeleteCapability(null)}
        />
      )}
    </>
  )
}
