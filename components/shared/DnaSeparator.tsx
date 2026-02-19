interface DnaSeparatorProps {
  className?: string
}

export default function DnaSeparator({ className = "" }: DnaSeparatorProps) {
  return (
    <div
      className={`w-full my-8 ${className}`}
      style={{
        height: "80px",
        backgroundImage: "url(/DNA-rows.png)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
        backgroundSize: "contain",
        opacity: 0.8,
      }}
      aria-hidden="true"
    />
  )
}
