export interface GraphNode {
  id: string
  type: "area" | "project"
  label: string
  slug?: string
  image?: string | null
  icon?: string | null
  status?: string
  /** 1-based index for project nodes (display number in graph) */
  projectIndex?: number
}

export interface GraphLink {
  source: string
  target: string
}

export interface GraphAdjacency {
  areaIdToProjectIds: Map<string, string[]>
  projectIdToAreaIds: Map<string, string[]>
}

export interface ResearchGraphResult {
  nodes: GraphNode[]
  links: GraphLink[]
  adjacency: GraphAdjacency
  countsPerTheme: Map<string, number>
}

export interface ProjectInput {
  id: string
  title: string
  slug?: string
  image_url?: string | null
  status?: string
  researchAreaIds: string[]
}

export interface ThemeInput {
  id: string
  name: string
  slug?: string
  icon?: string | null
}

export function buildResearchGraph(
  projects: ProjectInput[],
  researchAreas: ThemeInput[]
): ResearchGraphResult {
  const nodes: GraphNode[] = []
  const links: GraphLink[] = []
  const areaIdToProjectIds = new Map<string, string[]>()
  const projectIdToAreaIds = new Map<string, string[]>()
  const countsPerTheme = new Map<string, number>()

  for (const area of researchAreas) {
    nodes.push({
      id: area.id,
      type: "area",
      label: area.name,
      slug: area.slug,
      icon: area.icon ?? null,
    })
    areaIdToProjectIds.set(area.id, [])
    countsPerTheme.set(area.id, 0)
  }

  let projectIndex = 0
  for (const project of projects) {
    projectIndex += 1
    nodes.push({
      id: project.id,
      type: "project",
      label: project.title,
      slug: project.slug,
      image: project.image_url,
      status: project.status,
      projectIndex,
    })
    const areaIds: string[] = []
    projectIdToAreaIds.set(project.id, areaIds)
    for (const areaId of project.researchAreaIds) {
      links.push({ source: project.id, target: areaId })
      areaIds.push(areaId)
      const projs = areaIdToProjectIds.get(areaId) ?? []
      projs.push(project.id)
      areaIdToProjectIds.set(areaId, projs)
      countsPerTheme.set(areaId, (countsPerTheme.get(areaId) ?? 0) + 1)
    }
  }

  return {
    nodes,
    links,
    adjacency: { areaIdToProjectIds, projectIdToAreaIds },
    countsPerTheme,
  }
}
