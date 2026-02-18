import PageHeader from "@/components/shared/PageHeader"
import ContentSection from "@/components/shared/ContentSection"
import { MarkdownContent } from "@/components/shared/MarkdownContent"
import { Card, CardContent } from "@/components/ui/card"
import { getCapabilities } from "@/lib/db/queries"

export const revalidate = 3600

export default async function CapabilitiesPage() {
  const capabilities = await getCapabilities()

  return (
    <>
      <PageHeader
        title="Capabilities"
        description="State-of-the-art techniques and equipment for plant pathology research."
      />
      <ContentSection>
        {capabilities.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No capabilities listed yet.
          </p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {capabilities.map((cap: any) => (
              <Card key={cap.id} className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all">
                {/* Image with Overlay Title */}
                <div className="relative aspect-square bg-muted">
                  {cap.image_url ? (
                    <>
                      <div className="absolute inset-0 overflow-hidden">
                        <img 
                          src={cap.image_url} 
                          alt={cap.name}
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                          style={{ transformOrigin: "center center" }}
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
                      <h3 className="absolute bottom-4 left-4 right-4 text-white font-bold text-xl">
                        {cap.name}
                      </h3>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/20">
                      <span className="text-6xl mb-4">🔬</span>
                      <h3 className="font-bold text-xl px-4 text-center">{cap.name}</h3>
                    </div>
                  )}
                </div>
                
                {/* Description */}
                {cap.description && (
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground line-clamp-3">
                      <MarkdownContent>{cap.description}</MarkdownContent>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </ContentSection>
    </>
  )
}
