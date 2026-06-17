"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { approveDeletionRequest, rejectDeletionRequest } from "@/lib/actions/deletion-requests"
import type { DeletionRequest } from "@/lib/actions/deletion-requests"
import { Loader2, Check, X } from "lucide-react"
import { useRouter } from "next/navigation"

interface DeletionRequestsCardProps {
  requests: DeletionRequest[]
}

function formatEntityType(type: string): string {
  return type.replace(/_/g, " ")
}

export function DeletionRequestsCard({ requests: initial }: DeletionRequestsCardProps) {
  const { toast } = useToast()
  const router = useRouter()
  const [requests, setRequests] = useState(initial)
  const [busyId, setBusyId] = useState<string | null>(null)

  if (requests.length === 0) return null

  async function handleApprove(id: string) {
    setBusyId(id)
    const res = await approveDeletionRequest(id)
    setBusyId(null)
    if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
      return
    }
    setRequests((prev) => prev.filter((r) => r.id !== id))
    toast({ title: "Deletion approved", description: "The item has been removed." })
    router.refresh()
  }

  async function handleReject(id: string) {
    setBusyId(id)
    const res = await rejectDeletionRequest(id)
    setBusyId(null)
    if (res.error) {
      toast({ variant: "destructive", title: "Error", description: res.error })
      return
    }
    setRequests((prev) => prev.filter((r) => r.id !== id))
    toast({ title: "Deletion rejected" })
    router.refresh()
  }

  return (
    <Card className="border-amber-500/40">
      <CardHeader>
        <CardTitle>Pending deletion requests</CardTitle>
        <CardDescription>
          Assistant admins submitted these for your approval before removal.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {requests.map((req) => (
            <li
              key={req.id}
              className="flex flex-wrap items-center gap-3 py-2 border-b last:border-0"
            >
              <div className="flex-1 min-w-[200px]">
                <p className="font-medium">{req.entity_label}</p>
                <p className="text-xs text-muted-foreground">
                  {formatEntityType(req.entity_type)} · requested by {req.requested_by_email}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === req.id}
                  onClick={() => handleReject(req.id)}
                >
                  {busyId === req.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4 mr-1" />
                  )}
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={busyId === req.id}
                  onClick={() => handleApprove(req.id)}
                >
                  {busyId === req.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4 mr-1" />
                  )}
                  Approve delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
