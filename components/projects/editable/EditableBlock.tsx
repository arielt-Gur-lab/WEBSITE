"use client"

import { Button } from "@/components/ui/button"
import { Pencil } from "lucide-react"

interface EditableBlockProps {
  blockId: string
  label?: string
  isEmpty?: boolean
  isEditing: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: () => void | Promise<void>
  isSaving?: boolean
  children: React.ReactNode
  editContent: React.ReactNode
}

export function EditableBlock({
  blockId,
  label,
  isEmpty,
  isEditing,
  onEdit,
  onCancel,
  onSave,
  isSaving,
  children,
  editContent,
}: EditableBlockProps) {
  if (isEditing) {
    return (
      <div className="space-y-3 rounded-lg border border-primary/30 bg-muted/30 p-4">
        {label && (
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
        )}
        {editContent}
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            onClick={() => onSave()}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="group relative"
      data-block={blockId}
    >
      <button
        type="button"
        onClick={onEdit}
        className="absolute -right-2 -top-2 z-10 rounded-md border bg-background p-1.5 opacity-100 md:opacity-0 shadow-sm transition-opacity hover:bg-muted md:group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"
        title="Edit"
        aria-label={`Edit ${label || blockId}`}
      >
        <Pencil className="h-4 w-4 text-muted-foreground" aria-hidden />
      </button>
      <div className={isEmpty ? "text-muted-foreground italic" : ""}>
        {children}
      </div>
    </div>
  )
}
