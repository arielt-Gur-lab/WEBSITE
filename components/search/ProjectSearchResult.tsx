import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { ProjectWithThemes } from "@/lib/db/queries"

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

export default function ProjectSearchResult({ project }: { project: ProjectWithThemes }) {
  const summary = project.intro_text || project.description

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl">
              <Link href={`/projects/${project.slug}`} className="hover:text-primary transition-colors">
                {project.title}
              </Link>
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className={cn("capitalize", getStatusColor(project.status))}>
                {project.status}
              </Badge>
              {project.themes.map((theme) => (
                <Badge key={theme.id} variant="outline">
                  {theme.name}
                </Badge>
              ))}
            </div>
          </div>
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View project
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </CardHeader>
      {summary && (
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-3">{summary}</p>
        </CardContent>
      )}
    </Card>
  )
}
