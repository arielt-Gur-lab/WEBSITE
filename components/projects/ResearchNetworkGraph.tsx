"use client"

import { useCallback, useMemo, useState, useRef, useEffect } from "react"
import dynamic from "next/dynamic"
import { buildResearchGraph } from "@/lib/utils/research-graph"
import type { ProjectWithThemes } from "@/lib/db/queries"

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false })

interface ResearchNetworkGraphProps {
  projects: ProjectWithThemes[]
  themes: { id: string; name: string; slug?: string; icon?: string | null }[]
  focusedAreaId: string | null
  onFocusArea: (areaId: string | null) => void
  selectedProjectId: string | null
  onSelectProject: (projectId: string | null) => void
  onViewAsCards: () => void
}

export default function ResearchNetworkGraph({
  projects,
  themes,
  focusedAreaId,
  onFocusArea,
  selectedProjectId,
  onSelectProject,
  onViewAsCards,
}: ResearchNetworkGraphProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 600, height: 500 })
  const iconImagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const [, setImagesLoaded] = useState(0)

  useEffect(() => {
    const iconUrls = themes
      .map((t) => t.icon)
      .filter((icon): icon is string => Boolean(icon && (icon.startsWith("http") || icon.startsWith("/"))))
    const seen = new Set(iconUrls)
    seen.forEach((url) => {
      if (iconImagesRef.current.has(url)) return
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        iconImagesRef.current.set(url, img)
        setImagesLoaded((n) => n + 1)
      }
      img.src = url
    })
  }, [themes])

  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0]?.contentRect ?? { width: 600, height: 500 }
      setDimensions({ width: Math.max(300, width), height: Math.max(300, height) })
    })
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  const { graphData, adjacency, countsPerTheme } = useMemo(() => {
    const input = buildResearchGraph(
      projects.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        image_url: p.image_url,
        status: p.status,
        researchAreaIds: p.researchAreaIds,
      })),
      themes.map((t) => ({ id: t.id, name: t.name, slug: t.slug, icon: t.icon }))
    )
    return {
      graphData: { nodes: input.nodes, links: input.links },
      adjacency: input.adjacency,
      countsPerTheme: input.countsPerTheme,
    }
  }, [projects, themes])

  const highlightedIds = useMemo(() => {
    const ids = new Set<string>()
    if (focusedAreaId) {
      ids.add(focusedAreaId)
      const projIds = adjacency.areaIdToProjectIds.get(focusedAreaId) ?? []
      projIds.forEach((id) => ids.add(id))
    }
    if (hoveredNodeId) {
      ids.add(hoveredNodeId)
      const node = graphData.nodes.find((n) => n.id === hoveredNodeId)
      if (node) {
        if ((node as { type?: string }).type === "area") {
          const projIds = adjacency.areaIdToProjectIds.get(hoveredNodeId) ?? []
          projIds.forEach((id) => ids.add(id))
        } else {
          const areaIds = adjacency.projectIdToAreaIds.get(hoveredNodeId) ?? []
          areaIds.forEach((id) => ids.add(id))
        }
      }
    }
    return ids
  }, [focusedAreaId, hoveredNodeId, adjacency, graphData.nodes])

  const nodeColor = useCallback(
    (node: { id?: string | number }) => {
      const id = node?.id != null ? String(node.id) : null
      if (!id) return "#94a3b8"
      const isHighlighted = highlightedIds.size === 0 || highlightedIds.has(id)
      const opacity = isHighlighted ? 1 : 0.25
      const nodeData = node as { type?: string }
      if (nodeData.type === "area") {
        return `rgba(34, 197, 94, ${opacity})`
      }
      return `rgba(59, 130, 246, ${opacity})`
    },
    [highlightedIds]
  )

  const nodeVal = useCallback((node: Record<string, unknown>) => {
    return (node as { type?: string }).type === "area" ? 22 : 12
  }, [])

  const getLinkEndpointId = (ep: unknown): string | null => {
    if (ep == null) return null
    if (typeof ep === "string" || typeof ep === "number") return String(ep)
    const obj = ep as { id?: string | number }
    return obj?.id != null ? String(obj.id) : null
  }

  const linkColor = useCallback(
    (link: { source?: unknown; target?: unknown }) => {
      const src = getLinkEndpointId(link.source)
      const tgt = getLinkEndpointId(link.target)
      const srcHighlight = src && highlightedIds.has(src)
      const tgtHighlight = tgt && highlightedIds.has(tgt)
      const visible = highlightedIds.size === 0 || (srcHighlight && tgtHighlight)
      return visible ? "rgba(148, 163, 184, 0.8)" : "rgba(148, 163, 184, 0.15)"
    },
    [highlightedIds]
  )

  const linkVisibility = useCallback(
    (link: { source?: unknown; target?: unknown }) => {
      if (highlightedIds.size === 0) return true
      const src = getLinkEndpointId(link.source)
      const tgt = getLinkEndpointId(link.target)
      return Boolean(src && tgt && (highlightedIds.has(src) || highlightedIds.has(tgt)))
    },
    [highlightedIds]
  )

  const nodeLabel = useCallback(
    (node: Record<string, unknown>) => {
      const n = node as { id?: string; type?: string; label?: string }
      if ((n as { type?: string }).type === "project" && n.id) {
        const project = projects.find((p) => p.id === n.id)
        if (!project) return n.label ?? ""
        const lines: string[] = [project.title]
        lines.push(`Status: ${project.status}`)
        if (project.themes?.length) {
          lines.push(`Themes: ${project.themes.map((t) => t.name).join(", ")}`)
        }
        return lines.join("\n")
      }
      return (n.label ?? "") as string
    },
    [projects]
  )

  const nodeCanvasObjectMode = useCallback(() => "replace" as const, [])

  const nodeCanvasObject = useCallback(
    (node: Record<string, unknown>, ctx: CanvasRenderingContext2D) => {
      const n = node as { id?: string; type?: string; icon?: string | null; label?: string; x?: number; y?: number }
      const id = n?.id != null ? String(n.id) : null
      const isArea = n.type === "area"
      const isHighlighted = !id || highlightedIds.size === 0 || highlightedIds.has(id)

      if (isArea) {
        const x = (n.x ?? 0) as number
        const y = (n.y ?? 0) as number
        const radius = 20
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 2 * Math.PI)
        ctx.fillStyle = "rgb(255, 255, 255)"
        ctx.fill()
        ctx.strokeStyle = isHighlighted ? "rgb(22, 163, 74)" : "rgba(22, 163, 74, 0.4)"
        ctx.lineWidth = 2.5
        ctx.stroke()

        const icon = n.icon
        if (icon) {
          const isImageUrl = icon.startsWith("http") || icon.startsWith("/")
          if (isImageUrl) {
            const img = iconImagesRef.current.get(icon)
            if (img && img.complete && img.naturalWidth) {
              const size = Math.min(radius * 1.5, 44)
              ctx.save()
              ctx.beginPath()
              ctx.arc(x, y, radius - 2, 0, 2 * Math.PI)
              ctx.closePath()
              ctx.clip()
              ctx.drawImage(img, x - size / 2, y - size / 2, size, size)
              ctx.restore()
            }
          } else {
            ctx.textAlign = "center"
            ctx.textBaseline = "middle"
            ctx.fillStyle = isHighlighted ? "rgb(22, 163, 74)" : "rgba(22, 163, 74, 0.5)"
            const fontSize = Math.min(radius * 1.2, 26)
            ctx.font = `${fontSize}px sans-serif`
            ctx.fillText(icon, x, y)
          }
        }
      } else {
        const x = (n.x ?? 0) as number
        const y = (n.y ?? 0) as number
        const radius = 10
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 2 * Math.PI)
        ctx.fillStyle = "rgb(255, 255, 255)"
        ctx.fill()
        ctx.strokeStyle = isHighlighted ? "rgb(22, 163, 74)" : "rgba(22, 163, 74, 0.4)"
        ctx.lineWidth = 2
        ctx.stroke()

        const label = (n.label ?? "") as string
        const firstChar = label.trim() ? label.trim()[0].toUpperCase() : "?"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillStyle = isHighlighted ? "rgb(59, 130, 246)" : "rgba(59, 130, 246, 0.6)"
        ctx.font = `600 ${Math.min(radius * 1.2, 14)}px sans-serif`
        ctx.fillText(firstChar, x, y)
      }
    },
    [highlightedIds]
  )

  const handleNodeClick = useCallback(
    (node: { id?: string | number; type?: string }) => {
      const n = node as { id?: string | number; type?: string }
      const id = n?.id != null ? String(n.id) : null
      if (!id) return
      if (n.type === "area") {
        onFocusArea(focusedAreaId === id ? null : id)
      } else {
        onSelectProject(id)
      }
    },
    [focusedAreaId, onFocusArea, onSelectProject]
  )

  const handleNodeHover = useCallback(
    (node: { id?: string | number } | null) => {
      setHoveredNodeId(node?.id != null ? String(node.id) : null)
    },
    []
  )

  const handleBackgroundClick = useCallback(() => {
    onFocusArea(null)
  }, [onFocusArea])

  const focusedTheme = focusedAreaId ? themes.find((t) => t.id === focusedAreaId) : null
  const projectCount = focusedAreaId ? countsPerTheme.get(focusedAreaId) ?? 0 : 0

  return (
    <div ref={containerRef} className="relative h-[500px] min-h-[400px] w-full rounded-lg border bg-muted/20">
      {graphData.nodes.length === 0 ? (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          No projects or themes to display.
        </div>
      ) : (
        <ForceGraph2D
          graphData={graphData}
          width={dimensions.width}
          height={dimensions.height}
          nodeId="id"
          linkSource="source"
          linkTarget="target"
          nodeCanvasObjectMode={nodeCanvasObjectMode}
          nodeCanvasObject={nodeCanvasObject}
          nodeColor={nodeColor}
          nodeVal={nodeVal}
          nodeLabel={nodeLabel}
          linkColor={linkColor}
          linkVisibility={linkVisibility}
          onNodeClick={handleNodeClick}
          onNodeHover={handleNodeHover}
          onBackgroundClick={handleBackgroundClick}
          backgroundColor="transparent"
        />
      )}
      {/* Side panel when theme focused */}
      {focusedTheme && (
        <div className="absolute right-4 top-4 flex max-w-[220px] flex-col gap-2 rounded-lg border bg-background/95 p-4 shadow-md backdrop-blur">
          <div>
            <p className="font-semibold text-foreground">{focusedTheme.name}</p>
            <p className="text-sm text-muted-foreground">{projectCount} projects</p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onViewAsCards}
              className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              View as cards
            </button>
            <button
              type="button"
              onClick={() => onFocusArea(null)}
              className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Clear focus
            </button>
          </div>
        </div>
      )}
      {/* Switch to cards - always visible */}
      <div className="absolute bottom-4 left-4">
        <button
          type="button"
          onClick={onViewAsCards}
          className="rounded-md border bg-background/95 px-3 py-2 text-sm font-medium shadow backdrop-blur hover:bg-muted"
        >
          Switch to cards
        </button>
      </div>
    </div>
  )
}
