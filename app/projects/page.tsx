import Image from "next/image"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getProjects } from "@/lib/db/queries"

export const revalidate = 3600

export default async function ProjectsPage() {
  const projects = await getProjects()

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
      <PageHeader
        title="Projects"
        description="Current and completed research projects addressing key challenges in plant pathology."
      />
      <ContentSection>
        {projects.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No projects available yet.
          </p>
        ) : (
          <div className="space-y-8">
            {projects.map((project: any, index: number) => (
              <div 
                key={project.id} 
                className={`relative flex flex-col ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-8 items-center`}
              >
                {/* Project Image */}
                <div className="w-full md:w-1/2">
                  <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                    {project.image_url ? (
                      <Image 
                        src={project.image_url} 
                        alt={project.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        quality={100}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20">
                        <span className="text-8xl" aria-hidden="true">🔬</span>
                      </div>
                    )}
                    {/* Status Badge Overlay */}
                    <div className="absolute top-4 right-4">
                      <Badge className={getStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Project Content */}
                <div className="w-full md:w-1/2">
                  {project.theme && (
                    <p className="text-sm text-primary font-medium mb-2">{project.theme.name}</p>
                  )}
                  <h3 className="text-3xl font-serif font-bold mb-4">{project.title}</h3>
                  {project.description && (
                    <div className="text-muted-foreground mb-6 leading-relaxed">
                      <MarkdownContent>{project.description}</MarkdownContent>
                    </div>
                  )}
                  
                  {/* Project Dates */}
                  {(project.start_date || project.end_date) && (
                    <div className="flex flex-wrap gap-3 text-sm" role="list">
                      {project.start_date && project.end_date && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-full" role="listitem">
                          <span className="text-muted-foreground">Duration:</span>
                          <time dateTime={project.start_date} className="font-medium">{new Date(project.start_date).getFullYear()}</time>
                          <span>—</span>
                          <time dateTime={project.end_date} className="font-medium">{new Date(project.end_date).getFullYear()}</time>
                        </div>
                      )}
                      {project.start_date && !project.end_date && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-full" role="listitem">
                          <span className="text-muted-foreground">Started:</span>
                          <time dateTime={project.start_date} className="font-medium">{new Date(project.start_date).getFullYear()}</time>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </ContentSection>
    </>
  )
}
