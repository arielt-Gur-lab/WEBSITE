import type { ProjectWithThemes } from "@/lib/db/queries"

/** Flatten markdown-ish text for substring search (keeps words, drops common markup). */
function normalizeSearchText(value: string | null | undefined): string {
  if (!value) return ""
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_>`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
}

/** Text fields shown on the public project page that should be searchable. */
export function getProjectSearchableText(project: ProjectWithThemes): string {
  const themeNames = [
    ...(project.theme?.name ? [project.theme.name] : []),
    ...project.themes.map((theme) => theme.name),
  ]

  return [
    project.title,
    project.description,
    project.intro_text,
    project.content,
    project.findings,
    project.funding,
    project.cta_heading,
    project.cta_text,
    ...themeNames,
  ]
    .map((part) => normalizeSearchText(part))
    .filter(Boolean)
    .join(" ")
}

export function matchesProjectSearch(project: ProjectWithThemes, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return false
  return getProjectSearchableText(project).includes(q)
}
