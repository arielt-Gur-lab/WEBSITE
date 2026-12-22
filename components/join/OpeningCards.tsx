import { MarkdownContent } from "@/components/shared/MarkdownContent"

interface Opening {
  title: string
  text: string
  requirements: string
  startDate: string
}

interface OpeningCardsProps {
  openings: Opening[]
}

export default function OpeningCards({ openings }: OpeningCardsProps) {
  return (
    <div className="space-y-3">
      {openings.map((op, i) => (
        <article key={i} className="rounded-lg border bg-background p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-semibold text-foreground">{op.title}</h3>
            {op.startDate && (
              <p className="text-sm text-muted-foreground">{op.startDate}</p>
            )}
          </div>
          <div className="mt-3 prose prose-sm dark:prose-invert max-w-none">
            <MarkdownContent>{op.text}</MarkdownContent>
          </div>
          {op.requirements && (
            <p className="mt-3 text-sm text-muted-foreground">
              <strong className="text-foreground">Requirements:</strong> {op.requirements}
            </p>
          )}
        </article>
      ))}
    </div>
  )
}
