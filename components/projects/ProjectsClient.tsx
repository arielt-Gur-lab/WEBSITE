"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, ChevronUp, ChevronDown } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportProjects, importProjects } from "@/lib/actions/export-import"
import DeleteProjectDialog from "@/components/projects/DeleteProjectDialog"
import { createProjectDraft, toggleProjectVisibility, updateProjectOrder } from "@/lib/actions/projects"
import { useToast } from "@/components/ui/use-toast"

interface Theme {
  id: string
  name: string
}

interface Project {
  id: string
  title: string
  slug: string
  description: string | null
  theme_id: string | null
  status: string
  start_date: string | null
  end_date: string | null
  funding?: string | null
  image_url: string | null
  image_display_width?: number | null
  image_display_height?: number | null
  intro_text?: string | null
  content?: string | null
  cta_heading?: string | null
  cta_text?: string | null
  cta_button_label?: string | null
  cta_button_url?: string | null
  hidden?: boolean
  display_order?: number
  created_at: string
  updated_at: string
  theme?: Theme
}

interface ProjectsClientProps {
  initialProjects: Project[]
}

export default function ProjectsClient({ initialProjects }: ProjectsClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [deleteProject, setDeleteProject] = useState<Project | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [reorderingId, setReorderingId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const handleCreateProject = async () => {
    setCreating(true)
    const res = await createProjectDraft()
    setCreating(false)
    if (res.error) {
      toast({ variant: "destructive", title: "Error creating project", description: res.error })
      return
    }
    if (res.data?.id) {
      router.push(`/admin/projects/${res.data.id}/edit`)
    }
  }

  const handleToggleVisibility = async (project: Project) => {
    setTogglingId(project.id)
    const res = await toggleProjectVisibility(project.id)
    setTogglingId(null)
    if (!res.error) router.refresh()
  }

  const handleMove = async (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= initialProjects.length) return
    const reordered = [...initialProjects]
    ;[reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]]
    setReorderingId(initialProjects[index].id)
    const updates = reordered.map((p, i) => ({ id: p.id, display_order: i }))
    const res = await updateProjectOrder(updates)
    setReorderingId(null)
    if (res.error) {
      toast({ variant: "destructive", title: "Error reordering", description: res.error })
    } else {
      router.refresh()
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-700 dark:text-green-400'
      case 'completed':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400'
      case 'planned':
        return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400'
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400'
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Projects</h1>
            <p className="text-muted-foreground">
              Manage research projects and their details
            </p>
          </div>
          <div className="flex gap-2">
            <ExportButton
              onExport={exportProjects}
              label="Export"
              filename={`projects-${new Date().toISOString().slice(0, 10)}.json`}
            />
            <ImportButton
              onImport={importProjects}
              label="Import"
              confirmMessage="This will replace all projects and project-team links. Continue?"
            />
            <Button onClick={handleCreateProject} disabled={creating}>
              {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Projects ({initialProjects.length})</CardTitle>
            <CardDescription>
              Research projects linked to themes
            </CardDescription>
          </CardHeader>
          <CardContent>
            {initialProjects.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No projects yet.</p>
                <Button onClick={handleCreateProject} disabled={creating}>
                  {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Project
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {initialProjects.map((project, index) => (
                  <div
                    key={project.id}
                    className={`border rounded-lg p-4 hover:bg-muted/50 transition-colors ${project.hidden ? "opacity-60" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-medium">{project.title}</h3>
                          <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                          {project.hidden && (
                            <Badge variant="secondary">Hidden</Badge>
                          )}
                        </div>
                        {project.description && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {project.description.slice(0, 150)}
                            {project.description.length > 150 && '...'}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          {project.theme && (
                            <span>Theme: <span className="text-foreground">{project.theme.name}</span></span>
                          )}
                          {project.start_date && (
                            <span>
                              Start: <span className="text-foreground">
                                {new Date(project.start_date).toLocaleDateString()}
                              </span>
                            </span>
                          )}
                          {project.end_date && (
                            <span>
                              End: <span className="text-foreground">
                                {new Date(project.end_date).toLocaleDateString()}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 items-center">
                        <div className="flex flex-col gap-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleMove(index, "up")}
                            disabled={index === 0 || !!reorderingId}
                            title="Move up"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleMove(index, "down")}
                            disabled={index === initialProjects.length - 1 || !!reorderingId}
                            title="Move down"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleVisibility(project)}
                          disabled={!!togglingId}
                          title={project.hidden ? "Show on site" : "Hide from site"}
                        >
                          {project.hidden ? (
                            <Eye className="h-4 w-4 mr-1" />
                          ) : (
                            <EyeOff className="h-4 w-4 mr-1" />
                          )}
                          {project.hidden ? "Show" : "Hide"}
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/admin/projects/${project.id}/edit`}>
                            <Pencil className="h-4 w-4 mr-1" />
                            Edit
                          </Link>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteProject(project)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Dialog */}
      {deleteProject && (
        <DeleteProjectDialog
          projectId={deleteProject.id}
          projectTitle={deleteProject.title}
          open={!!deleteProject}
          onOpenChange={(open) => !open && setDeleteProject(null)}
        />
      )}
    </>
  )
}
