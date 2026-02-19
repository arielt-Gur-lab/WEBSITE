interface DnaColumnSeparatorProps {
  className?: string
}

export default function DnaColumnSeparator({ className = "" }: DnaColumnSeparatorProps) {
  return (
    <div
      className={`shrink-0 w-10 lg:w-14 self-stretch min-h-[200px] ${className}`}
      style={{
        backgroundImage: "url(/DNA-column.png)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
        backgroundSize: "contain",
        opacity: 0.8,
      }}
      aria-hidden="true"
    />
  )
}
