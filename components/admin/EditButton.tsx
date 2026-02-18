"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Edit } from "lucide-react"

interface EditButtonProps {
  entityType: string
  entityId: string
  className?: string
}

export default function EditButton({ entityType, entityId, className }: EditButtonProps) {
  // In a full implementation, this would check if user is admin
  // For now, we'll always show it in demo mode
  
  return (
    <Button
      size="sm"
      variant="outline"
      className={className}
      asChild
    >
      <Link href={`/admin/${entityType}/${entityId}/edit`}>
        <Edit className="h-3 w-3 mr-1" />
        Edit
      </Link>
    </Button>
  )
}
