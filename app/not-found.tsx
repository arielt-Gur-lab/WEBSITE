import Link from "next/link"
import ContentSection from "@/components/shared/ContentSection"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <ContentSection>
      <div className="max-w-lg mx-auto text-center">
        <h1 className="font-serif text-3xl font-bold mb-4">Page not found</h1>
        <p className="text-muted-foreground mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </ContentSection>
  )
}
