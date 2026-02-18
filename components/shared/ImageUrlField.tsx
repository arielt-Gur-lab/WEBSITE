"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ImageUrlFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  /** Preview size: sm (24), md (32), lg (40) in rem-ish; aspect for square vs auto width */
  previewSize?: "sm" | "md" | "lg"
  previewAspect?: "square" | "auto"
  required?: boolean
}

const sizeClasses = {
  sm: "h-24 w-24",
  md: "h-32 w-32",
  lg: "h-40 w-auto",
}

export function ImageUrlField({
  id,
  label,
  value,
  onChange,
  placeholder = "https://example.com/image.jpg",
  hint,
  previewSize = "md",
  previewAspect = "auto",
  required = false,
}: ImageUrlFieldProps) {
  const previewClass =
    previewAspect === "square"
      ? `${sizeClasses[previewSize]} object-cover`
      : previewSize === "lg"
        ? "h-40 w-auto object-cover"
        : previewSize === "md"
          ? "h-32 w-auto object-cover"
          : "h-24 w-24 object-cover"

  return (
    <div>
      <Label htmlFor={id}>{label}{required ? " *" : ""}</Label>
      {hint && (
        <p className="text-xs text-muted-foreground mb-1.5">{hint}</p>
      )}
      <Input
        id={id}
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
      {value && (
        <div className="mt-2">
          <img
            src={value}
            alt="Preview"
            className={`${previewClass} rounded-md border border-border`}
            onError={(e) => {
              e.currentTarget.style.display = "none"
            }}
          />
        </div>
      )}
    </div>
  )
}
