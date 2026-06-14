"use client"

import { useCallback, useMemo, useState, useRef, useEffect } from "react"
import dynamic from "next/dynamic"
import { forceCollide } from "d3-force-3d"
import { buildResearchGraph } from "@/lib/utils/research-graph"
import type { ProjectWithThemes } from "@/lib/db/queries"
import type { GraphNode } from "@/lib/utils/research-graph"

const ForceGraph2DWithRef = dynamic(() => import("./ForceGraph2DWithRef"), { ssr: false })

/** Visual radius (drawn circle) — theme nodes */
const THEME_DISPLAY_RADIUS = 20
/** Visual radius (drawn circle) — project nodes */
const PROJECT_DISPLAY_RADIUS = 10
/** Extra padding so collision boundary is far outside the circle — clear separation between nodes */
const COLLISION_PADDING = 25
/** For force simulation node size */
const THEME_RADIUS = THEME_DISPLAY_RADIUS + 2
const PROJECT_RADIUS = PROJECT_DISPLAY_RADIUS + 2
/** Ignore resize deltas smaller than a typical scrollbar (drawer open/close) */
const RESIZE_IGNORE_DELTA = 24

type SimNode = GraphNode & { x?: number; y?: number; fx?: number; fy?: number }

type ForceGraphRef = {
  graph2ScreenCoords: (x: number, y: number) => { x: number; y: number }
  d3Force: (name: string, fn: unknown) => unknown
  d3ReheatSimulation?: () => unknown
  graphData?: () => { nodes: SimNode[]; links: unknown[] }
}

interface ResearchNetworkGraphProps {
  projects: ProjectWithThemes[]
  themes: { id: string; name: string; slug?: string; icon?: string | null }[]
  focusedAreaId: string | null
  onFocusArea: (areaId: string | null) => void
  selectedProjectId: string | null
  onSelectProject: (projectId: string | null) => void
  onViewAsCards: () => void
  themeBorderColor?: string
  projectBorderColor?: string
}

function parseColorHex(hex: string): { r: number; g: number; b: number } {
  const m = hex.replace(/^#/, "").match(/.{2}/g)
  if (!m) return { r: 22, g: 163, b: 74 }
  return { r: parseInt(m[0], 16), g: parseInt(m[1], 16), b: parseInt(m[2], 16) }
}

function toRgba(hex: string, alpha: number): string {
  const { r, g, b } = parseColorHex(hex)
  return `rgba(${r},${g},${b},${alpha})`
}

export default function ResearchNetworkGraph({
  projects,
  themes,
  focusedAreaId,
  onFocusArea,
  selectedProjectId,
  onSelectProject,
  onViewAsCards,
  themeBorderColor = "#16a34a",
  projectBorderColor = "#2563eb",
}: ResearchNetworkGraphProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [bubblePosition, setBubblePosition] = useState<{ left: number; top: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fgRef = useRef<ForceGraphRef | null>(null)
  const positionCacheRef = useRef<Map<string, { x: number; y: number }>>(new Map())
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null)
  const iconImagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const [, setImagesLoaded] = useState(0)
  const rafRef = useRef<number | null>(null)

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
    const el = containerRef.current
    if (!el) return
    const setSize = () => {
      const { width, height } = el.getBoundingClientRect()
      const next = { width: Math.max(300, width), height: Math.max(300, height) }
      setDimensions((prev) => {
        if (
          prev &&
          Math.abs(prev.width - next.width) < RESIZE_IGNORE_DELTA &&
          Math.abs(prev.height - next.height) < RESIZE_IGNORE_DELTA
        ) {
          return prev
        }
        return next
      })
    }
    const ro = new ResizeObserver(setSize)
    ro.observe(el)
    setSize() // initial size so we don't render graph with placeholder dimensions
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

  const graphDataForRender = useMemo(() => {
    const cache = positionCacheRef.current
    const nodes = graphData.nodes.map((n) => {
      const cached = cache.get(n.id)
      if (!cached) return n
      return { ...n, x: cached.x, y: cached.y, fx: cached.x, fy: cached.y }
    })
    return { nodes, links: graphData.links }
  }, [graphData])

  const nodeIdSignature = useMemo(
    () => graphData.nodes.map((n) => n.id).sort().join(","),
    [graphData.nodes]
  )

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

  // Collision force: apply when ref is ready; reheat only for nodes without cached positions
  useEffect(() => {
    const applyCollision = () => {
      const g = fgRef.current
      if (!g || graphData.nodes.length === 0) return false
      const collide = forceCollide()
        .radius((d) => {
          const node = d as { type?: string }
          const base = node.type === "area" ? THEME_DISPLAY_RADIUS : PROJECT_DISPLAY_RADIUS
          return base + COLLISION_PADDING
        })
        .iterations(5)
      g.d3Force("collision", collide as never)
      const needsLayout = graphData.nodes.some((n) => !positionCacheRef.current.has(n.id))
      if (needsLayout && typeof g.d3ReheatSimulation === "function") {
        g.d3ReheatSimulation()
      }
      return true
    }
    const id = setInterval(() => {
      if (applyCollision()) clearInterval(id)
    }, 50)
    const timeoutId = setTimeout(() => clearInterval(id), 2000)
    return () => {
      clearInterval(id)
      clearTimeout(timeoutId)
    }
  }, [nodeIdSignature, graphData.nodes])

  // Update bubble position when hovering a project node
  useEffect(() => {
    if (!hoveredNode || (hoveredNode as { type?: string }).type !== "project") {
      setBubblePosition(null)
      return
    }
    let cancelled = false
    const tick = () => {
      if (cancelled) return
      const g = fgRef.current
      const container = containerRef.current
      if (!g || !container) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }
      const node = hoveredNode as { x?: number; y?: number }
      const x = node.x ?? 0
      const y = node.y ?? 0
      const screen = g.graph2ScreenCoords(x, y)
      const rect = container.getBoundingClientRect()
      const bubbleHalfWidth = 100
      const bubbleEstimatedHeight = 56
      let left = screen.x - rect.left + container.scrollLeft
      let top = screen.y - rect.top + container.scrollTop - 36
      left = Math.max(bubbleHalfWidth, Math.min(rect.width - bubbleHalfWidth, left))
      top = Math.max(0, Math.min(rect.height - bubbleEstimatedHeight, top))
      setBubblePosition({ left, top })
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [hoveredNode])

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
    return (node as { type?: string }).type === "area" ? THEME_RADIUS : PROJECT_RADIUS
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

  // Native tooltip disabled for projects; we use custom bubble. Theme nodes keep label.
  const nodeLabel = useCallback(
    (node: Record<string, unknown>) => {
      const n = node as { type?: string; label?: string }
      if (n.type === "project") return ""
      return (n.label ?? "") as string
    },
    []
  )

  const nodeCanvasObjectMode = useCallback(() => "replace" as const, [])

  const nodeCanvasObject = useCallback(
    (node: Record<string, unknown>, ctx: CanvasRenderingContext2D) => {
      const n = node as { id?: string; type?: string; icon?: string | null; label?: string; x?: number; y?: number; projectIndex?: number }
      const id = n?.id != null ? String(n.id) : null
      const isArea = n.type === "area"
      const isHighlighted = !id || highlightedIds.size === 0 || highlightedIds.has(id)
      const themeStroke = isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.4)
      const projectStroke = isHighlighted ? projectBorderColor : toRgba(projectBorderColor, 0.4)

      if (isArea) {
        const x = (n.x ?? 0) as number
        const y = (n.y ?? 0) as number
        const radius = THEME_DISPLAY_RADIUS
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 2 * Math.PI)
        ctx.fillStyle = "rgb(255, 255, 255)"
        ctx.fill()
        ctx.strokeStyle = themeStroke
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
            ctx.fillStyle = isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.5)
            const fontSize = Math.min(radius * 1.2, 26)
            ctx.font = `${fontSize}px sans-serif`
            ctx.fillText(icon, x, y)
          }
        }
      } else {
        const x = (n.x ?? 0) as number
        const y = (n.y ?? 0) as number
        const radius = PROJECT_DISPLAY_RADIUS
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 2 * Math.PI)
        ctx.fillStyle = "rgb(255, 255, 255)"
        ctx.fill()
        ctx.strokeStyle = projectStroke
        ctx.lineWidth = 2
        ctx.stroke()

        const num = n.projectIndex != null ? String(n.projectIndex) : "?"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillStyle = isHighlighted ? "rgb(59, 130, 246)" : "rgba(59, 130, 246, 0.6)"
        ctx.font = `600 ${Math.min(radius * 1.2, 14)}px sans-serif`
        ctx.fillText(num, x, y)
      }
    },
    [highlightedIds, themeBorderColor, projectBorderColor]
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
    (node: { id?: string | number; type?: string } | null) => {
      setHoveredNodeId(node?.id != null ? String(node.id) : null)
      setHoveredNode(node && node.type === "project" ? (node as GraphNode) : null)
    },
    []
  )

  const handleBackgroundClick = useCallback(() => {
    onFocusArea(null)
  }, [onFocusArea])

  // Pin settled positions so re-renders / drawer resize don't restart the layout
  const handleEngineStop = useCallback(() => {
    const g = fgRef.current
    if (!g?.graphData) return
    const data = g.graphData()
    for (const node of data.nodes) {
      if (node.x == null || node.y == null) continue
      node.fx = node.x
      node.fy = node.y
      positionCacheRef.current.set(node.id, { x: node.x, y: node.y })
    }
  }, [])

  const focusedTheme = focusedAreaId ? themes.find((t) => t.id === focusedAreaId) : null
  const projectCount = focusedAreaId ? countsPerTheme.get(focusedAreaId) ?? 0 : 0

  return (
    <div ref={containerRef} className="relative h-[750px] min-h-[600px] w-full rounded-lg border bg-muted/20">
      {graphData.nodes.length === 0 ? (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          No projects or themes to display.
        </div>
      ) : dimensions === null ? (
        <div className="flex h-full items-center justify-center text-muted-foreground animate-pulse">
          Loading graph…
        </div>
      ) : (
        <ForceGraph2DWithRef
          graphRef={fgRef}
          graphData={graphDataForRender}
          width={dimensions.width}
          height={dimensions.height}
          minZoom={0.25}
          maxZoom={2}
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
          onEngineStop={handleEngineStop}
          backgroundColor="transparent"
        />
      )}
      {/* Project title bubble above hovered node — thin blue border */}
      {bubblePosition && hoveredNode && (hoveredNode as { type?: string }).type === "project" && (
        <div
          className="pointer-events-none absolute z-10 max-w-[200px] rounded-md border border-blue-500 bg-background/95 px-2 py-1.5 text-sm font-medium shadow-md backdrop-blur"
          style={{
            left: bubblePosition.left,
            top: bubblePosition.top,
            transform: "translate(-50%, 0)",
          }}
        >
          {projects.find((p) => p.id === (hoveredNode as { id?: string }).id)?.title ?? (hoveredNode as { label?: string }).label ?? ""}
        </div>
      )}
      {/* Left panel: connected theme names when hovering a project — each with thin green border */}
      {hoveredNode && (hoveredNode as { type?: string }).type === "project" && hoveredNodeId && (() => {
        const areaIds = adjacency.projectIdToAreaIds.get(hoveredNodeId) ?? []
        const linkedThemes = themes.filter((t) => areaIds.includes(t.id))
        if (linkedThemes.length === 0) return null
        return (
          <div className="pointer-events-none absolute left-4 top-1/2 z-10 flex w-[180px] -translate-y-1/2 flex-col gap-2">
            {linkedThemes.map((theme) => (
              <div
                key={theme.id}
                className="rounded-md border border-green-500 bg-background/95 px-2 py-1.5 text-sm font-medium shadow-md backdrop-blur"
              >
                {theme.name}
              </div>
            ))}
          </div>
        )
      })()}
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
