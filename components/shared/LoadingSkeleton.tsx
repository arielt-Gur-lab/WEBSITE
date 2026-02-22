export default function LoadingSkeleton() {
  return (
    <div className="animate-leaf-shimmer space-y-8">
      <div className="border-b bg-muted/50 py-12">
        <div className="container mx-auto px-4 flex flex-col items-center">
          {/* Leaf strip - nature theme branding */}
          <div
            className="h-10 w-48 mb-4 opacity-70"
            style={{
              backgroundImage: "url(/leaf-rows-repeat.png)",
              backgroundRepeat: "repeat-x",
              backgroundPosition: "center",
              backgroundSize: "auto 40px",
            }}
            aria-hidden
          />
          <p className="text-muted-foreground text-sm font-medium">Loading...</p>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-tl-2xl rounded-br-2xl rounded-tr-lg rounded-bl-lg border border-primary/20 bg-primary/10 p-6"
            >
              <div className="h-6 w-3/4 bg-primary/25 rounded-tl-xl rounded-br-lg mb-4" />
              <div className="h-4 w-full bg-accent/30 rounded-tl-lg rounded-br-md mb-2" />
              <div className="h-4 w-5/6 bg-muted-foreground/15 rounded-tl-lg rounded-br-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
