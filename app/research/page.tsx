import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getThemes } from "@/lib/db/queries"

export const revalidate = 3600 // ISR: revalidate every hour

export default async function ResearchPage() {
  const themes = await getThemes()

  return (
    <>
      <PageHeader
        title="Research"
        description="Advancing Sustainable Crop Protection through Integrated Fungal Epidemiology and Innovative Disease Management."
      />
      <ContentSection>
        <div className="space-y-12">
          <div>
            <h2 className="font-serif text-3xl font-bold mb-6">Research Themes</h2>
            {themes.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No research themes available yet.
              </p>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {themes.map((theme) => (
                  <Card key={theme.id} className="group hover:shadow-xl transition-all duration-300">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-20 h-20 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                          {theme.icon && (
                            theme.icon.startsWith('http') || theme.icon.startsWith('/') ? (
                              <img 
                                src={theme.icon} 
                                alt={theme.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="text-5xl">{theme.icon}</div>
                            )
                          )}
                        </div>
                        <div className="flex-1">
                          <CardTitle className="mb-2 group-hover:text-primary transition-colors">{theme.name}</CardTitle>
                          {theme.description && (
                            <div className="text-base text-muted-foreground">
                              <MarkdownContent>{theme.description}</MarkdownContent>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </ContentSection>
    </>
  )
}
