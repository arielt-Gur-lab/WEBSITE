import { cn } from "@/lib/utils"

interface LeafSeparatorProps {
  className?: string
  /** Match ContentSection inner container width (e.g. max-w-[1380px]) */
  innerClassName?: string
  /** When true, uses repeat-y for a vertical column separator */
  vertical?: boolean
}

export default function LeafSeparator({
  className = "",
  innerClassName = "",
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
    <div className={cn("container mx-auto px-4 my-8", innerClassName)}>
      <div
        className={cn("w-full h-20", className)}
        style={{
          backgroundImage: "url(/leaf-rows-repeat.png)",
          backgroundRepeat: "repeat-x",
          backgroundPosition: "center",
          backgroundSize: "auto 80px",
          opacity: 0.85,
        }}
        aria-hidden="true"
      />
    </div>
  )
}
