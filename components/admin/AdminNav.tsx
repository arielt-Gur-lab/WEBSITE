"use client"

import Link from "next/link"
import type { AdminAuth } from "@/lib/auth/admin-roles"

export function AdminNav({ auth }: { auth: AdminAuth | null }) {
  const role = auth?.role ?? "admin"
  const isLabPartner = role === "lab_partner"
  const isAssistantAdmin = role === "assistant_admin"
  const showPublications = !isLabPartner && !isAssistantAdmin

  return (
    <div className="border-b bg-background/50">
      <div className="container mx-auto px-4">
        <nav className="flex gap-6 py-3 overflow-x-auto">
          <Link
            href="/admin"
            className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
          >
            Dashboard
          </Link>
          {!isLabPartner && (
            <Link
              href="/admin/themes"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Themes
            </Link>
          )}
          <Link
            href="/admin/projects"
            className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
          >
            Projects
          </Link>
          {!isLabPartner && (
            <>
              <Link
                href="/admin/people"
                className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
              >
                People
              </Link>
              {showPublications && (
              <Link
                href="/admin/publications"
                className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
              >
                Publications
              </Link>
              )}
              <Link
                href="/admin/capabilities"
                className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
              >
                Capabilities
              </Link>
              <Link
                href="/admin/news"
                className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
              >
                News
              </Link>
            </>
          )}
          <Link
            href="/admin/gallery"
            className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
          >
            Gallery
          </Link>
          <Link
            href="/admin/images"
            className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
          >
            Images
          </Link>
          {role === "admin" && (
            <Link
              href="/admin/users"
              className="text-sm font-medium text-muted-foreground hover:text-primary whitespace-nowrap"
            >
              Users
            </Link>
          )}
        </nav>
      </div>
    </div>
  )
}
