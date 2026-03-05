import { cn } from "@/lib/utils"

interface ContentSectionProps {
  children: React.ReactNode
  className?: string
  /** Optional class for the inner container (e.g. max-w-7xl to widen content) */
  innerClassName?: string
}

export default function ContentSection({ children, className, innerClassName }: ContentSectionProps) {
  return (
    <section className={cn("py-12", className)}>
      <div className={cn("container mx-auto px-4", innerClassName)}>
        {children}
      </div>
    </section>
  )
}
