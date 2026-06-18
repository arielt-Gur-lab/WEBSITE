import { cn } from "@/lib/utils"

interface LeafSeparatorProps {
  className?: string
  /** When true, uses repeat-y for a vertical column separator */
  vertical?: boolean
}

export default function LeafSeparator({
  className = "",
  vertical = false,
}: LeafSeparatorProps) {
  if (vertical) {
    return (
      <div
        className={cn("shrink-0 w-20 lg:w-24 self-stretch min-h-[240px]", className)}
        style={{
          backgroundImage: "url(/leaf-rows-repeat.png)",
          backgroundRepeat: "repeat-y",
          backgroundPosition: "center center",
          backgroundSize: "80px auto",
          opacity: 0.85,
        }}
        aria-hidden="true"
      />
    )
  }

  return (
    <div className={cn("flex justify-center my-8", className)}>
      <div
        className="h-20 w-full max-w-3xl"
        style={{
          backgroundImage: "url(/leaf-rows-repeat.png)",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundSize: "contain",
          opacity: 0.85,
        }}
        aria-hidden="true"
      />
    </div>
  )
}
