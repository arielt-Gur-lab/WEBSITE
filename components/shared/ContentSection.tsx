import { cn } from "@/lib/utils"

interface ContentSectionProps {
  children: React.ReactNode
  className?: string
}

export default function ContentSection({ children, className }: ContentSectionProps) {
  return (
    <section className={cn("py-12", className)}>
      <div className="container mx-auto px-4">
        {children}
      </div>
    </section>
  )
}
