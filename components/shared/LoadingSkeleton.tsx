export default function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="border-b bg-muted/50 py-12">
        <div className="container mx-auto px-4">
          <div className="h-10 w-48 bg-muted-foreground/20 rounded mb-3" />
          <div className="h-5 w-96 max-w-full bg-muted-foreground/10 rounded" />
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-lg border bg-card p-6">
              <div className="h-6 w-3/4 bg-muted-foreground/20 rounded mb-4" />
              <div className="h-4 w-full bg-muted-foreground/10 rounded mb-2" />
              <div className="h-4 w-5/6 bg-muted-foreground/10 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
