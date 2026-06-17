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
const CENTER_X = SVG_WIDTH / 2
const CENTER_Y = SVG_HEIGHT / 2
const THEME_RING_RADIUS = 255
const PROJECT_MAX_RADIUS = 145
const THEME_RADIUS = 52
const PROJECT_RADIUS = 14
const THEME_HIT_RADIUS = THEME_RADIUS + 10
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

type PositionedNode = GraphNode & {
  x: number
  y: number
  angle?: number
}

function layoutThemeNodes(themeNodes: GraphNode[]): PositionedNode[] {
  if (themeNodes.length === 0) return []
  if (themeNodes.length === 1) {
    return [{ ...themeNodes[0], x: CENTER_X, y: CENTER_Y - THEME_RING_RADIUS, angle: -Math.PI / 2 }]
  }

  return themeNodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / themeNodes.length - Math.PI / 2
    return {
      ...node,
      x: CENTER_X + THEME_RING_RADIUS * Math.cos(angle),
      y: CENTER_Y + THEME_RING_RADIUS * Math.sin(angle),
      angle,
    }
  })
}

function layoutProjectNodes(projectNodes: GraphNode[]): PositionedNode[] {
  if (projectNodes.length === 0) return []
  if (projectNodes.length === 1) {
    return [{ ...projectNodes[0], x: CENTER_X, y: CENTER_Y }]
  }

  return projectNodes.map((node, index) => {
    const angle = index * GOLDEN_ANGLE
    const radius = PROJECT_MAX_RADIUS * Math.sqrt((index + 1) / projectNodes.length)
    return {
      ...node,
      x: CENTER_X + radius * Math.cos(angle),
      y: CENTER_Y + radius * Math.sin(angle),
    }
  })
}

function themeLabelAnchor(angle: number): "start" | "middle" | "end" {
  if (Math.abs(Math.cos(angle)) < 0.25) return "middle"
  return Math.cos(angle) > 0 ? "start" : "end"
}

function truncateTitle(title: string, max = 36): string {
  return title.length > max ? `${title.slice(0, max)}…` : title
}

function SidebarThemeCircle({
  icon,
  label,
  borderColor,
  highlighted,
}: {
  icon?: string | null
  label: string
  borderColor: string
  highlighted?: boolean
}) {
  return (
    <div
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[2.5px] bg-white"
      style={{ borderColor: highlighted ? borderColor : toRgba(borderColor, 0.45) }}
    >
      {icon ? (
        icon.startsWith("http") || icon.startsWith("/") ? (
          <img src={icon} alt="" className="h-9 w-9 object-contain" />
        ) : (
          <span className="text-2xl leading-none" style={{ color: borderColor }}>
            {icon}
          </span>
        )
      ) : (
        <span className="text-sm font-bold" style={{ color: borderColor }}>
          {label.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  )
}

function SidebarProjectCircle({
  index,
  borderColor,
  highlighted = true,
}: {
  index: number
  borderColor: string
  highlighted?: boolean
}) {
  const stroke = highlighted ? borderColor : toRgba(borderColor, 0.35)
  const fill = highlighted ? "rgb(59, 130, 246)" : "rgba(59, 130, 246, 0.55)"
  return (
    <div
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 bg-white text-[11px] font-bold"
      style={{ borderColor: stroke, color: fill }}
    >
      {index}
    </div>
  )
}

interface ResearchNetworkGraphProps {
  projects: ProjectWithThemes[]
  themes: { id: string; name: string; slug?: string; icon?: string | null }[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string | null) => void
  onViewAsCarousel: () => void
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
  onViewAsCarousel,
  themeBorderColor = "#16a34a",
  projectBorderColor = "#2563eb",
}: ResearchNetworkGraphProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [hoveredThemeId, setHoveredThemeId] = useState<string | null>(null)

  const { graphData, adjacency } = useMemo(() => {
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

  const positionedThemeNodes = useMemo<PositionedNode[]>(
    () => layoutThemeNodes(themeNodes),
    [themeNodes]
  )

  const positionedProjectNodes = useMemo<PositionedNode[]>(
    () => layoutProjectNodes(projectNodes),
    [projectNodes]
  )

  const nodesById = useMemo(() => {
    const map = new Map<string, PositionedNode>()
    positionedThemeNodes.forEach((node) => map.set(node.id, node))
    positionedProjectNodes.forEach((node) => map.set(node.id, node))
    return map
  }, [positionedThemeNodes, positionedProjectNodes])

  const linkSourceProjectId = useMemo(() => {
    if (hoveredNodeId) {
      const node = graphData.nodes.find((n) => n.id === hoveredNodeId)
      if (node?.type === "project") return hoveredNodeId
    }
    return selectedProjectId
  }, [hoveredNodeId, selectedProjectId, graphData.nodes])

  const highlightedIds = useMemo(() => {
    const ids = new Set<string>()
    if (hoveredThemeId) {
      ids.add(hoveredThemeId)
      const projIds = adjacency.areaIdToProjectIds.get(hoveredThemeId) ?? []
      projIds.forEach((id) => ids.add(id))
    }
    if (hoveredNodeId && hoveredNodeId !== hoveredThemeId) {
      ids.add(hoveredNodeId)
      const node = graphData.nodes.find((n) => n.id === hoveredNodeId)
      if (node?.type === "project") {
        const areaIds = adjacency.projectIdToAreaIds.get(hoveredNodeId) ?? []
        areaIds.forEach((id) => ids.add(id))
      }
    }
    if (selectedProjectId) {
      ids.add(selectedProjectId)
      const areaIds = adjacency.projectIdToAreaIds.get(selectedProjectId) ?? []
      areaIds.forEach((id) => ids.add(id))
    }
    return ids
  }, [hoveredThemeId, hoveredNodeId, adjacency, graphData.nodes, selectedProjectId])

  const getLinkEndpointId = (ep: unknown): string | null => {
    if (ep == null) return null
    if (typeof ep === "string" || typeof ep === "number") return String(ep)
    const obj = ep as { id?: string | number }
    return obj?.id != null ? String(obj.id) : null
  }

  const hoveredTheme = useMemo(() => {
    if (!hoveredThemeId) return null
    return themes.find((theme) => theme.id === hoveredThemeId) ?? null
  }, [hoveredThemeId, themes])

  const hoveredProjectNode = useMemo(() => {
    if (!hoveredNodeId) return null
    const node = graphData.nodes.find((n) => n.id === hoveredNodeId)
    return node?.type === "project" ? node : null
  }, [hoveredNodeId, graphData.nodes])

  const hoveredProject = useMemo(() => {
    if (!hoveredProjectNode) return null
    return projects.find((project) => project.id === hoveredProjectNode.id) ?? null
  }, [hoveredProjectNode, projects])

  const hoverThemeIds = hoveredProjectNode
    ? adjacency.projectIdToAreaIds.get(hoveredProjectNode.id) ?? []
    : []

  const hoverThemes = useMemo(
    () => themes.filter((theme) => hoverThemeIds.includes(theme.id)),
    [themes, hoverThemeIds]
  )

  const hoveredThemeGraphNode = useMemo(
    () => (hoveredThemeId ? positionedThemeNodes.find((node) => node.id === hoveredThemeId) ?? null : null),
    [hoveredThemeId, positionedThemeNodes]
  )

  const themeConnectedProjects = useMemo(() => {
    if (!hoveredThemeId) return []
    const ids = adjacency.areaIdToProjectIds.get(hoveredThemeId) ?? []
    return ids
      .map((id) => {
        const graphNode = projectNodes.find((node) => node.id === id)
        const project = projects.find((p) => p.id === id)
        if (!graphNode || !project) return null
        return {
          id,
          title: project.title,
          projectIndex: graphNode.projectIndex ?? 0,
        }
      })
      .filter((item): item is { id: string; title: string; projectIndex: number } => item != null)
      .sort((a, b) => a.projectIndex - b.projectIndex)
  }, [hoveredThemeId, adjacency.areaIdToProjectIds, projectNodes, projects])

  const handleThemeHover = useCallback((themeId: string | null) => {
    setHoveredThemeId(themeId)
    setHoveredNodeId(themeId)
  }, [])

  const handleProjectHover = useCallback((projectId: string | null) => {
    setHoveredNodeId(projectId)
    if (projectId) setHoveredThemeId(null)
  }, [])

  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      if (node.type !== "project") return
      onSelectProject(selectedProjectId === node.id ? null : node.id)
    },
    [onSelectProject, selectedProjectId]
  )

  const detailTitle = hoveredProject?.title ?? "Hover a project or topic"
  const detailSubtitle = hoveredProject ? "Research topics" : null

  return (
    <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="flex min-h-[700px] flex-col gap-4 rounded-lg border bg-muted/20 p-4">
        <div className="rounded-lg border bg-background/95 p-4 shadow-sm">
          {hoveredTheme && hoveredThemeGraphNode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <SidebarThemeCircle
                  icon={hoveredThemeGraphNode.icon}
                  label={hoveredTheme.name}
                  borderColor={themeBorderColor}
                  highlighted
                />
                <p className="text-sm font-semibold leading-snug text-foreground">{hoveredTheme.name}</p>
              </div>
              {themeConnectedProjects.length > 0 ? (
                <ul className="space-y-2">
                  {themeConnectedProjects.map((project) => (
                    <li key={project.id} className="flex items-center gap-3">
                      <SidebarProjectCircle
                        index={project.projectIndex}
                        borderColor={projectBorderColor}
                      />
                      <span className="truncate text-sm text-foreground">
                        {truncateTitle(project.title)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No connected projects in this view.</p>
              )}
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-foreground">{detailTitle}</p>
              {detailSubtitle && (
                <p className="mt-1 text-sm text-muted-foreground">{detailSubtitle}</p>
              )}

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
            </>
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
          onClick={onViewAsCarousel}
          className="rounded-md border bg-background/95 px-3 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
        >
          Switch to carousel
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
            <circle
              cx={CENTER_X}
              cy={CENTER_Y}
              r={THEME_RING_RADIUS}
              fill="none"
              stroke="rgba(148, 163, 184, 0.18)"
              strokeWidth="1"
              strokeDasharray="4 6"
              pointerEvents="none"
            />

            {linkSourceProjectId &&
              graphData.links.map((link, index) => {
                const sourceId = getLinkEndpointId(link.source)
                const targetId = getLinkEndpointId(link.target)
                if (!sourceId || !targetId || sourceId !== linkSourceProjectId) return null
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
                    stroke="rgba(59, 130, 246, 0.75)"
                    strokeWidth={2.5}
                  />
                )
              })}

            {positionedThemeNodes.map((node) => {
              const isHighlighted = highlightedIds.size === 0 || highlightedIds.has(node.id)
              const isHovered = hoveredThemeId === node.id
              const stroke = isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.35)
              const angle = node.angle ?? -Math.PI / 2
              const labelDistance = THEME_RADIUS + 18
              const labelX = node.x + labelDistance * Math.cos(angle)
              const labelY = node.y + labelDistance * Math.sin(angle) + 4
              const labelAnchor = themeLabelAnchor(angle)

              return (
                <g key={node.id} className="cursor-default">
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={THEME_HIT_RADIUS}
                    fill="transparent"
                    pointerEvents="all"
                    onMouseEnter={() => handleThemeHover(node.id)}
                    onMouseLeave={() => handleThemeHover(null)}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isHovered ? THEME_RADIUS + 4 : THEME_RADIUS}
                    fill="white"
                    stroke={stroke}
                    strokeWidth={isHovered ? 3.5 : 2.5}
                    pointerEvents="none"
                  />
                  {node.icon ? (
                    node.icon.startsWith("http") || node.icon.startsWith("/") ? (
                      <image
                        href={node.icon}
                        x={node.x - 32}
                        y={node.y - 32}
                        width={64}
                        height={64}
                        preserveAspectRatio="xMidYMid meet"
                        pointerEvents="none"
                      />
                    ) : (
                      <text
                        x={node.x}
                        y={node.y + 12}
                        textAnchor="middle"
                        fill={isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.45)}
                        fontSize="52"
                        pointerEvents="none"
                      >
                        {node.icon}
                      </text>
                    )
                  ) : (
                    <text
                      x={node.x}
                      y={node.y + 8}
                      textAnchor="middle"
                      fill={isHighlighted ? themeBorderColor : toRgba(themeBorderColor, 0.45)}
                      fontSize="18"
                      fontWeight="700"
                      pointerEvents="none"
                    >
                      {node.label.slice(0, 2).toUpperCase()}
                    </text>
                  )}
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor={labelAnchor}
                    fill={isHighlighted ? "#0f172a" : "rgba(15, 23, 42, 0.55)"}
                    fontSize="14"
                    fontWeight={isHovered ? "700" : "500"}
                    pointerEvents="all"
                    onMouseEnter={() => handleThemeHover(node.id)}
                    onMouseLeave={() => handleThemeHover(null)}
                  >
                    {node.label.length > 28 ? `${node.label.slice(0, 28)}...` : node.label}
                  </text>
                </g>
              )
            })}

            {positionedProjectNodes.map((node) => {
              const isHighlighted = highlightedIds.size === 0 || highlightedIds.has(node.id)
              const isSelected = selectedProjectId === node.id
              const isHovered = hoveredNodeId === node.id && hoveredThemeId !== node.id
              const stroke = isSelected
                ? projectBorderColor
                : isHighlighted
                  ? projectBorderColor
                  : toRgba(projectBorderColor, 0.35)

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => handleProjectHover(node.id)}
                  onMouseLeave={() => handleProjectHover(null)}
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
                    pointerEvents="none"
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
