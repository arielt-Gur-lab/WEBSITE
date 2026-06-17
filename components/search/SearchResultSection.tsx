import type { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SearchResultSectionProps {
  title: string
  count?: number
  emptyMessage: string
  children?: ReactNode
}

export default function SearchResultSection({
  title,
  count,
  emptyMessage,
  children,
}: SearchResultSectionProps) {
  const hasResults = count == null ? Boolean(children) : count > 0

  return (
    <section aria-labelledby={`search-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2
          id={`search-${title.toLowerCase().replace(/\s+/g, "-")}`}
          className="font-serif text-2xl font-bold"
        >
          {title}
        </h2>
        {count != null && (
          <span className="text-sm text-muted-foreground">
            {count} {count === 1 ? "result" : "results"}
          </span>
        )}
      </div>

      {hasResults ? (
        <div className="space-y-4">{children}</div>
      ) : (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">No matches</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </CardContent>
        </Card>
      )}
    </section>
  )
}
