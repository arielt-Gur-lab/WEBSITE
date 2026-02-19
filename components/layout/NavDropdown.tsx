"use client"

import Link from "next/link"
import { createPortal } from "react-dom"
import { useRef, useState, useEffect, useCallback } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

type Item = { href: string; label: string }

type NavDropdownProps = {
  label: string
  items: Item[]
  pathname: string
  isActive: boolean
  ariaLabel: string
}

export function NavDropdown({ label, items, pathname, isActive, ariaLabel }: NavDropdownProps) {
  const triggerRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })

  const updatePosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setPosition({
      top: rect.bottom + 4,
      left: rect.left,
    })
  }, [])

  useEffect(() => {
    if (!isOpen) return
    updatePosition()
    const onScroll = () => updatePosition()
    window.addEventListener("scroll", onScroll, true)
    return () => window.removeEventListener("scroll", onScroll, true)
  }, [isOpen, updatePosition])

  return (
    <>
      <div
        ref={triggerRef}
        className="relative"
        onMouseEnter={() => {
          setIsOpen(true)
          updatePosition()
        }}
        onMouseLeave={() => setIsOpen(false)}
      >
        <button
          type="button"
          className={cn(
            "flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
            isActive ? "text-primary bg-primary/10" : "text-muted-foreground"
          )}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label={ariaLabel}
        >
          {label}
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {typeof document !== "undefined" &&
        isOpen &&
        createPortal(
          <div
            className="fixed z-[60] min-w-[180px] animate-in fade-in-0 zoom-in-95"
            style={{ top: position.top, left: position.left }}
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          >
            <div className="rounded-md border bg-background py-1 shadow-md">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "block px-4 py-2 text-sm hover:bg-muted",
                    pathname === item.href ? "text-primary font-medium" : "text-muted-foreground"
                  )}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
