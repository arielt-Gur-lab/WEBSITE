"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import ProjectsGrid from "@/components/projects/ProjectsGrid"
import ProjectsWheelCarousel from "@/components/projects/ProjectsWheelCarousel"
import type { ProjectWithThemes } from "@/lib/db/queries"
import { cn } from "@/lib/utils"

const ResearchNetworkGraph = dynamic(
  () => import("@/components/projects/ResearchNetworkGraph"),
  { ssr: false }
)

type ViewMode = "carousel" | "cards" | "network"
type StatusFilter = "all" | "active" | "completed" | "paused"

function parseViewMode(value: string | null): ViewMode {
  if (value === "cards" || value === "network" || value === "carousel") {
    return value
  }
  return "carousel"
}

interface ProjectsPageClientProps {
  projects: ProjectWithThemes[]
  themes: { id: string; name: string; slug?: string; icon?: string | null }[]
  themeBorderColor?: string
  projectBorderColor?: string
}

export default function ProjectsPageClient({
  projects,
  themes,
  themeBorderColor = "#16a34a",
  projectBorderColor = "#2563eb",
}: ProjectsPageClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [view, setViewState] = useState<ViewMode>(() =>
    parseViewMode(searchParams.get("view"))
  )
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(() =>
    (searchParams.get("status") as StatusFilter) || "all"
  )
  const [themeId, setThemeId] = useState<string | null>(() =>
    searchParams.get("theme")
  )
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "")
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() =>
    searchParams.get("project")
  )

  const syncToUrl = useCallback(
    (updates: {
      view?: ViewMode
      status?: StatusFilter
      theme?: string | null
      q?: string
      project?: string | null
    }) => {
      const params = new URLSearchParams(searchParams.toString())
      const v = updates.view ?? view
      const s = updates.status ?? statusFilter
      const t = updates.theme ?? themeId
      const qq = updates.q ?? query
      const p = updates.project ?? selectedProjectId
      if (v !== "carousel") params.set("view", v)
      else params.delete("view")
      if (s !== "all") params.set("status", s)
      else params.delete("status")
      if (t) params.set("theme", t)
      else params.delete("theme")
      if (qq) params.set("q", qq)
      else params.delete("q")
      if (p) params.set("project", p)
      else params.delete("project")
      const qs = params.toString()
      router.replace(qs ? `?${qs}` : "/projects", { scroll: false })
    },
    [view, statusFilter, themeId, query, selectedProjectId, router, searchParams]
  )

  const setView = useCallback(
    (v: ViewMode) => {
      setViewState(v)
      syncToUrl({ view: v })
    },
    [syncToUrl]
  )

  const setStatus = useCallback(
    (s: StatusFilter) => {
      setStatusFilter(s)
      syncToUrl({ status: s })
    },
    [syncToUrl]
  )

  const setQueryFilter = useCallback(
    (q: string) => {
      setQuery(q)
      syncToUrl({ q: q || undefined })
    },
    [syncToUrl]
  )

  const setSelected = useCallback(
    (p: string | null) => {
      setSelectedProjectId(p)
      syncToUrl({ project: p ?? undefined })
    },
    [syncToUrl]
  )

  useEffect(() => {
    setViewState(parseViewMode(searchParams.get("view")))
    const s = searchParams.get("status") as StatusFilter | null
    const t = searchParams.get("theme")
    const qq = searchParams.get("q")
    if (s) setStatusFilter(s)
    if (t !== undefined) setThemeId(t)
    if (qq !== undefined) setQuery(qq ?? "")
  }, [searchParams])

  const filteredProjects = useMemo(() => {
    let list = projects
    if (statusFilter !== "all") {
      list = list.filter((p) => p.status === statusFilter)
    }
    if (themeId) {
      list = list.filter((p) => p.researchAreaIds.includes(themeId))
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter((p) => p.title.toLowerCase().includes(q))
    }
    return list
  }, [projects, statusFilter, themeId, query])

  const handleViewAsCarousel = useCallback(() => {
    setView("carousel")
  }, [setView])

  const hasFocus = selectedProjectId != null || themeId != null

  const clearFocus = useCallback(() => {
    setSelectedProjectId(null)
    setThemeId(null)
    syncToUrl({ project: null, theme: null })
  }, [syncToUrl])

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768

  const sectionTitle = themeId
    ? themes.find((t) => t.id === themeId)?.name
    : undefined

  return (
    <section aria-labelledby="projects-heading">
      <h2 id="projects-heading" className="sr-only">
        Research projects
      </h2>

      <div className="mb-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative inline-flex items-center gap-2">
            <div
              role="tablist"
              aria-label="View mode"
              className="inline-flex rounded-lg border p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={view === "carousel"}
                onClick={() => setView("carousel")}
                className={cn(
                  "rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  view === "carousel"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Carousel
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "cards"}
                onClick={() => setView("cards")}
                className={cn(
                  "rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  view === "cards"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Cards
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "network"}
                onClick={() => setView("network")}
                className={cn(
                  "rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  view === "network"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Network
              </button>
            </div>
            {hasFocus && (
              <>
                <span
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-background"
                  aria-hidden
                  title="Focus active"
                />
                <button
                  type="button"
                  onClick={clearFocus}
                  className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Show all
                </button>
              </>
            )}
          </div>
          {view === "network" && isMobile && (
            <span className="text-xs text-muted-foreground">
              Best on desktop
            </span>
          )}
          <input
            type="search"
            placeholder="Search projects..."
            value={query}
            onChange={(e) => setQueryFilter(e.target.value)}
            className="max-w-[200px] rounded-md border px-3 py-2 text-sm"
            aria-label="Search projects by title"
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter by status"
        >
          {(["all", "active", "completed", "paused"] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={statusFilter === s}
              onClick={() => setStatus(s)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium capitalize",
                statusFilter === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {view === "carousel" ? (
        <ProjectsWheelCarousel
          projects={filteredProjects}
          sectionTitle={sectionTitle}
        />
      ) : view === "cards" ? (
        <ProjectsGrid
          projects={filteredProjects}
          sectionTitle={sectionTitle}
        />
      ) : (
        <div className="relative">
          <ResearchNetworkGraph
            projects={filteredProjects}
            themes={themes}
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelected}
            onViewAsCarousel={handleViewAsCarousel}
            themeBorderColor={themeBorderColor}
            projectBorderColor={projectBorderColor}
          />
        </div>
      )}
    </section>
  )
}
