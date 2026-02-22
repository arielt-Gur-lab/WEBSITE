"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportProjects, importProjects } from "@/lib/actions/export-import"
import ProjectDialog from "@/components/projects/ProjectDialog"
import DeleteProjectDialog from "@/components/projects/DeleteProjectDialog"
import { toggleProjectVisibility } from "@/lib/actions/projects"

interface Theme {
  id: string
  name: string
}

interface Person {
  id: string
  first_name: string
  last_name: string
  slug: string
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
  created_at: string
  updated_at: string
  theme?: Theme
}

interface ProjectsClientProps {
  initialProjects: Project[]
  themes: Theme[]
  people: Person[]
}

export default function ProjectsClient({ initialProjects, themes, people }: ProjectsClientProps) {
  const router = useRouter()
  const [createOpen, setCreateOpen] = useState(false)
  const [editProject, setEditProject] = useState<Project | null>(null)
  const [deleteProject, setDeleteProject] = useState<Project | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const handleToggleVisibility = async (project: Project) => {
    setTogglingId(project.id)
    const res = await toggleProjectVisibility(project.id)
    setTogglingId(null)
    if (!res.error) router.refresh()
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
            <Button onClick={() => setCreateOpen(true)}>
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
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Project
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {initialProjects.map((project) => (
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
                      <div className="flex gap-2">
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditProject(project)}
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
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

      {/* Create Dialog */}
      <ProjectDialog
        themes={themes}
        people={people}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {/* Edit Dialog */}
      <ProjectDialog
        project={editProject}
        themes={themes}
        people={people}
        open={!!editProject}
        onOpenChange={(open) => !open && setEditProject(null)}
      />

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
