interface DnaColumnSeparatorProps {
  className?: string
}

export default function DnaColumnSeparator({ className = "" }: DnaColumnSeparatorProps) {
  return (
    <div
      className={`shrink-0 w-16 lg:w-24 self-stretch min-h-[240px] bg-muted/30 ${className}`}
      style={{
        backgroundImage: "url(/DNA-colum.png)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
        backgroundSize: "contain",
        opacity: 0.9,
      }}
      aria-hidden="true"
    />
  )
}
