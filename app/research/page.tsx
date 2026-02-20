import type { Metadata } from "next"
import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { getThemes } from "@/lib/db/queries"

export const revalidate = 3600 // ISR: revalidate every hour

export const metadata: Metadata = {
  title: "Research | Plant Pathology Lab",
  description:
    "Advancing sustainable crop protection through integrated fungal epidemiology and innovative disease management.",
}

export default async function ResearchPage() {
  const themes = await getThemes()

  return (
    <>
      <PageHeader
        title="Research"
        description="Advancing Sustainable Crop Protection through Integrated Fungal Epidemiology and Innovative Disease Management."
      />
      <ContentSection>
        {themes.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No research areas available yet.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {themes.map((theme) => (
              <Card
                key={theme.id}
                className="group overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Large image area - ready for realistic photos */}
                  <div className="relative w-full sm:w-48 lg:w-56 flex-shrink-0 aspect-[4/3] sm:aspect-square bg-primary/10 overflow-hidden">
                    {theme.icon &&
                      (theme.icon.startsWith("http") || theme.icon.startsWith("/") ? (
                        <img
                          src={theme.icon}
                          alt={theme.name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-5xl sm:text-6xl">
                          {theme.icon}
                        </div>
                      ))}
                  </div>
                  <CardHeader className="flex-1 flex flex-col justify-center">
                    <CardTitle className="mb-2 group-hover:text-primary transition-colors">
                      {theme.name}
                    </CardTitle>
                    {theme.description && (
                      <div className="text-base text-muted-foreground line-clamp-4 sm:line-clamp-none">
                        <MarkdownContent>{theme.description}</MarkdownContent>
                      </div>
                    )}
                  </CardHeader>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ContentSection>
    </>
  )
}
