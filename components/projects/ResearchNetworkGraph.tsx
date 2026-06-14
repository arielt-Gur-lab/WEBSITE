"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useMemo, useState } from "react"
import { ArrowRight, FlaskConical, X } from "lucide-react"
import { buildResearchGraph } from "@/lib/utils/research-graph"
import type { ProjectWithThemes } from "@/lib/db/queries"
import type { GraphNode } from "@/lib/utils/research-graph"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const SVG_WIDTH = 960
const SVG_HEIGHT = 700
const DETAILS_PANEL_WIDTH = 280
const GRAPH_LEFT = 70
const GRAPH_RIGHT = SVG_WIDTH - 50
const THEME_X = 120
const PROJECT_START_X = 300
const GRAPH_TOP = 70
const GRAPH_BOTTOM = SVG_HEIGHT - 70
const THEME_RADIUS = 26
const PROJECT_RADIUS = 14
const PROJECT_COLUMNS = 5

type PositionedNode = GraphNode & {
  x: number
  y: number
}

interface ResearchNetworkGraphProps {
  projects: ProjectWithThemes[]
  themes: { id: string; name: string; slug?: string; icon?: string | null }[]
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
  selectedProjectId,
  onSelectProject,
  onViewAsCards,
  themeBorderColor = "#16a34a",
  projectBorderColor = "#2563eb",
}: ResearchNetworkGraphProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)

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

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? null,
    [projects, selectedProjectId]
  )

  const themeNodes = useMemo(
    () => graphData.nodes.filter((node) => node.type === "area"),
    [graphData.nodes]
  )

  const projectNodes = useMemo(
    () => graphData.nodes.filter((node) => node.type === "project"),
    [graphData.nodes]
  )

  const positionedThemeNodes = useMemo<PositionedNode[]>(() => {
    const step = themeNodes.length > 1 ? (GRAPH_BOTTOM - GRAPH_TOP) / (themeNodes.length - 1) : 0
    return themeNodes.map((node, index) => ({
      ...node,
      x: THEME_X,
      y: themeNodes.length === 1 ? SVG_HEIGHT / 2 : GRAPH_TOP + index * step,
    }))
  }, [themeNodes])

  const positionedProjectNodes = useMemo<PositionedNode[]>(() => {
    const rows = Math.max(1, Math.ceil(projectNodes.length / PROJECT_COLUMNS))
    const usableWidth = GRAPH_RIGHT - PROJECT_START_X
    const usableHeight = GRAPH_BOTTOM - GRAPH_TOP
    const columnStep = PROJECT_COLUMNS > 1 ? usableWidth / (PROJECT_COLUMNS - 1) : 0
    const rowStep = rows > 1 ? usableHeight / (rows - 1) : 0

    return projectNodes.map((node, index) => {
      const column = index % PROJECT_COLUMNS
      const row = Math.floor(index / PROJECT_COLUMNS)
      const offset = row % 2 === 0 ? 0 : Math.min(28, columnStep / 5)
      return {
        ...node,
        x: PROJECT_START_X + column * columnStep + offset,
        y: rows === 1 ? SVG_HEIGHT / 2 : GRAPH_TOP + row * rowStep,
      }
    })
  }, [projectNodes])

  const nodesById = useMemo(() => {
    const map = new Map<string, PositionedNode>()
    positionedThemeNodes.forEach((node) => map.set(node.id, node))
    positionedProjectNodes.forEach((node) => map.set(node.id, node))
    return map
  }, [positionedThemeNodes, positionedProjectNodes])

  const highlightedIds = useMemo(() => {
    const ids = new Set<string>()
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
    if (selectedProjectId) {
      ids.add(selectedProjectId)
      const areaIds = adjacency.projectIdToAreaIds.get(selectedProjectId) ?? []
      areaIds.forEach((id) => ids.add(id))
    }
    return ids
  }, [hoveredNodeId, adjacency, graphData.nodes, selectedProjectId])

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

  const hoveredNode = hoveredNodeId ? nodesById.get(hoveredNodeId) ?? null : null

  const hoveredProject = useMemo(() => {
    if (!hoveredNode || hoveredNode.type !== "project") return null
    return projects.find((project) => project.id === hoveredNode.id) ?? null
  }, [hoveredNode, projects])

  const hoveredTheme = useMemo(() => {
    if (!hoveredNode || hoveredNode.type !== "area") return null
    return themes.find((theme) => theme.id === hoveredNode.id) ?? null
  }, [hoveredNode, themes])

  const hoverThemeIds = hoveredNode?.type === "project"
    ? adjacency.projectIdToAreaIds.get(hoveredNode.id) ?? []
    : []

  const hoverThemes = useMemo(
    () => themes.filter((theme) => hoverThemeIds.includes(theme.id)),
    [themes, hoverThemeIds]
  )

  const hoverProjects = useMemo(() => {
    if (!hoveredNode || hoveredNode.type !== "area") return []
    const projectIds = adjacency.areaIdToProjectIds.get(hoveredNode.id) ?? []
    return projects.filter((project) => projectIds.includes(project.id))
  }, [hoveredNode, adjacency.areaIdToProjectIds, projects])

  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      if (node.type !== "project") return
      onSelectProject(selectedProjectId === node.id ? null : node.id)
    },
    [onSelectProject, selectedProjectId]
  )

  const handleNodeHover = useCallback(
    (nodeId: string | null) => {
      setHoveredNodeId(nodeId)
    },
    []
  )

  const detailTitle = hoveredProject?.title ?? hoveredTheme?.name ?? "Hover a project or topic"
  const detailSubtitle = hoveredProject
    ? "Research topics"
    : hoveredTheme
      ? `${countsPerTheme.get(hoveredTheme.id) ?? 0} connected projects`
      : "The details panel stays fixed while the nodes remain completely static."

  return (
    <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="flex min-h-[700px] flex-col gap-4 rounded-lg border bg-muted/20 p-4">
        <div className="rounded-lg border bg-background/95 p-4 shadow-sm">
          <p className="text-sm font-semibold text-foreground">{detailTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{detailSubtitle}</p>

          {hoveredProject && hoverThemes.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {hoverThemes.map((theme) => (
                <span
                  key={theme.id}
                  className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700"
                >
                  {theme.name}
                </span>
              ))}
            </div>
          )}

          {hoveredTheme && (
            <div className="mt-4 max-h-[260px] space-y-2 overflow-y-auto pr-1">
              {hoverProjects.length > 0 ? (
                hoverProjects.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-md border border-border/70 bg-muted/40 px-3 py-2 text-sm text-foreground"
                  >
                    {project.title}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No connected projects in this view.</p>
              )}
            </div>
          )}

          {!hoveredNode && (
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>Hover a project node to see its connected research topics.</li>
              <li>Hover a topic node to see the projects linked to it.</li>
              <li>Click a project node to open a short preview card.</li>
            </ul>
          )}
        </div>

        <div className="rounded-lg border bg-background/95 p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Project preview</p>
              <p className="text-sm text-muted-foreground">
                Click a project node to pin its short card here.
              </p>
            </div>
            {selectedProject && (
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                className="rounded-md border p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Close project preview"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>

          {selectedProject ? (
            <div className="space-y-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
                {selectedProject.image_url ? (
                  <Image
                    src={selectedProject.image_url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 1280px) 100vw, 280px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20">
                    <FlaskConical className="h-12 w-12 text-primary/40" aria-hidden />
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-base font-semibold text-foreground">{selectedProject.title}</h3>
                <Badge className={cn("mt-2 capitalize", getStatusColor(selectedProject.status))}>
                  {selectedProject.status}
                </Badge>
                {selectedProject.description ? (
                  <p className="mt-3 line-clamp-5 text-sm leading-6 text-muted-foreground">
                    {selectedProject.description}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No short description is available for this project yet.
                  </p>
                )}
              </div>

              {selectedProject.themes && selectedProject.themes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedProject.themes.map((theme) => (
                    <span
                      key={theme.id}
                      className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {theme.name}
                    </span>
                  ))}
                </div>
              )}

              <Link
                href={`/projects/${selectedProject.slug}`}
                className="inline-flex w-full items-center justify-center rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Open project page
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No project selected. Click one of the blue nodes to open its preview.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onViewAsCards}
          className="rounded-md border bg-background/95 px-3 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
        >
          Switch to cards
        </button>
      </aside>

      <div className="rounded-lg border bg-muted/20 p-3">
        {graphData.nodes.length === 0 ? (
          <div className="flex min-h-[700px] items-center justify-center text-muted-foreground">
            No projects or themes to display.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="h-[700px] w-full"
            aria-label="Static research network"
          >
            <rect
              x={GRAPH_LEFT}
              y={GRAPH_TOP - 25}
              width={DETAILS_PANEL_WIDTH - 20}
              height={SVG_HEIGHT - GRAPH_TOP + 10}
              rx="18"
              fill="rgba(255,255,255,0.42)"
              stroke="rgba(148, 163, 184, 0.28)"
              strokeWidth="1"
            />
            <text x={THEME_X - 34} y={GRAPH_TOP - 40} fill="#64748b" fontSize="14" fontWeight="600">
              Topics
            </text>
            <text x={PROJECT_START_X - 22} y={GRAPH_TOP - 40} fill="#64748b" fontSize="14" fontWeight="600">
              Projects
            </text>

            {graphData.links.map((link, index) => {
              const sourceId = getLinkEndpointId(link.source)
              const targetId = getLinkEndpointId(link.target)
              if (!sourceId || !targetId) return null
              const source = nodesById.get(sourceId)
              const target = nodesById.get(targetId)
              if (!source || !target) return null

              return (
                <line
                  key={`${sourceId}-${targetId}-${index}`}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={linkColor(link)}
                  strokeWidth={highlightedIds.size === 0 ? 1.5 : highlightedIds.has(sourceId) && highlightedIds.has(targetId) ? 2.5 : 1}
                />
              )
            })}

            {positionedThemeNodes.map((node) => {
              const isHighlighted = highlightedIds.size === 0 || highlightedIds.has(node.id)
              const isHovered = hoveredNodeId === node.id
              const stroke = isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.35)

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => handleNodeHover(node.id)}
                  onMouseLeave={() => handleNodeHover(null)}
                  className="cursor-default"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isHovered ? THEME_RADIUS + 3 : THEME_RADIUS}
                    fill="white"
                    stroke={stroke}
                    strokeWidth={isHovered ? 3 : 2.5}
                  />
                  {node.icon ? (
                    node.icon.startsWith("http") || node.icon.startsWith("/") ? (
                      <image
                        href={node.icon}
                        x={node.x - 16}
                        y={node.y - 16}
                        width={32}
                        height={32}
                        preserveAspectRatio="xMidYMid meet"
                      />
                    ) : (
                      <text
                        x={node.x}
                        y={node.y + 8}
                        textAnchor="middle"
                        fill={isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.45)}
                        fontSize="26"
                      >
                        {node.icon}
                      </text>
                    )
                  ) : (
                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      fill={isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.45)}
                      fontSize="14"
                      fontWeight="700"
                    >
                      {node.label.slice(0, 2).toUpperCase()}
                    </text>
                  )}
                  <text
                    x={node.x + 42}
                    y={node.y + 5}
                    fill={isHighlighted ? "#0f172a" : "rgba(15, 23, 42, 0.55)"}
                    fontSize="14"
                    fontWeight={isHovered ? "700" : "500"}
                  >
                    {node.label.length > 24 ? `${node.label.slice(0, 24)}...` : node.label}
                  </text>
                </g>
              )
            })}

            {positionedProjectNodes.map((node) => {
              const isHighlighted = highlightedIds.size === 0 || highlightedIds.has(node.id)
              const isSelected = selectedProjectId === node.id
              const isHovered = hoveredNodeId === node.id
              const stroke = isSelected
                ? projectBorderColor
                : isHighlighted
                  ? projectBorderColor
                  : toRgba(projectBorderColor, 0.35)

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => handleNodeHover(node.id)}
                  onMouseLeave={() => handleNodeHover(null)}
                  onClick={() => handleNodeClick(node)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isHovered || isSelected ? PROJECT_RADIUS + 2 : PROJECT_RADIUS}
                    fill="white"
                    stroke={stroke}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill={isHighlighted ? "rgb(59, 130, 246)" : "rgba(59, 130, 246, 0.55)"}
                    fontSize="11"
                    fontWeight="700"
                  >
                    {node.projectIndex ?? "?"}
                  </text>
                </g>
              )
            })}
          </svg>
        )}
      </div>
    </div>
  )
}

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
    case "completed":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800"
    case "paused":
      return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800"
    default:
      return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-800"
  }
}
