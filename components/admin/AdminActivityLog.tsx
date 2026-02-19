"use client"

import { useState, useEffect, useCallback } from "react"
import { getAdminActivityLog, type ActivityLogEntry } from "@/lib/actions/admin-log"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, RefreshCw } from "lucide-react"

function formatAction(action: string): string {
  switch (action) {
    case "create":
      return "Created"
    case "update":
      return "Updated"
    case "delete":
      return "Deleted"
    default:
      return action
  }
}

function formatEntityLabel(entityType: string, entityLabel: string): string {
  const typeLabels: Record<string, string> = {
    theme: "Theme",
    project: "Project",
    person: "Person",
    publication: "Publication",
    capability: "Capability",
    news_item: "News",
    gallery_image: "Gallery image",
    site_setting: "Site",
  }
  const typeLabel = typeLabels[entityType] ?? entityType
  if (entityType === "site_setting") {
    return `${typeLabel}: ${entityLabel}`
  }
  return `${typeLabel}: ${entityLabel}`
}

function formatTimeAgo(createdAt: string): string {
  const date = new Date(createdAt)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} day${seconds < 172800 ? "" : "s"} ago`
  return date.toLocaleDateString()
}

function LogRow({ entry }: { entry: ActivityLogEntry }) {
  const actionText = formatAction(entry.action)
  const entityText = formatEntityLabel(entry.entity_type, entry.entity_label)
  const timeText = formatTimeAgo(entry.created_at)
  return (
    <div className="flex items-start gap-2 py-1.5 text-sm border-b border-border/50 last:border-0">
      <span className="text-muted-foreground shrink-0 w-20">{timeText}</span>
      <span className="truncate">
        <span className="font-medium">{actionText}</span> {entityText} by{" "}
        <span className="text-muted-foreground">{entry.user_email}</span>
      </span>
    </div>
  )
}

export function AdminActivityLog() {
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(false)

  const fetchLog = useCallback(async () => {
    setLoading(true)
    const data = await getAdminActivityLog(50)
    setEntries(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (open) {
      fetchLog()
    }
  }, [open, fetchLog])

  return (
    <div className="border-t bg-background mt-auto">
      <div
        className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-muted/50"
        onClick={() => setOpen(!open)}
      >
        <span className="text-sm font-medium">Activity Log</span>
        <div className="flex items-center gap-1">
          {open && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation()
                fetchLog()
              }}
              disabled={loading}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          )}
          {open ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>
      {open && (
        <div className="max-h-[200px] overflow-y-auto px-4 pb-3">
          {loading ? (
            <p className="py-4 text-sm text-muted-foreground">Loading...</p>
          ) : entries.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">No activity yet.</p>
          ) : (
            <div className="space-y-0">
              {entries.map((entry) => (
                <LogRow key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
