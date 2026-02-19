"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Menu, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const researchItems = [
  { href: "/research", label: "Research Areas" },
  { href: "/capabilities", label: "Capabilities" },
  { href: "/projects", label: "Projects" },
]
const aboutItems = [
  { href: "/people", label: "People" },
  { href: "/join", label: "Join Us" },
]

function isActiveInGroup(pathname: string, items: { href: string }[]) {
  return items.some((item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)))
}

interface HeaderProps {
  showLeafSeparator?: boolean
}

export default function Header({ showLeafSeparator = true }: HeaderProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [researchOpen, setResearchOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-visible" role="banner">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center space-x-3" aria-label="Plant Pathology Lab Home">
              <img 
                src="/lab-logo.png" 
                alt="Plant Pathology Lab Logo" 
                className="h-16 w-16 object-contain"
              />
              <div className="flex flex-col">
                <span className="font-serif text-lg font-bold leading-tight">
                  Plant Pathology Lab
                </span>
                <span className="text-xs text-muted-foreground">
                  Shamir Research Institute
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            <Link
              href="/"
              className={cn(
                "px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                pathname === "/" ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              Home
            </Link>
            {/* Research dropdown */}
            <div className="relative group">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                  isActiveInGroup(pathname, researchItems)
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground"
                )}
                aria-expanded="false"
                aria-haspopup="true"
                aria-label="Research submenu"
              >
                Research
                <ChevronDown className="h-4 w-4" aria-hidden />
              </button>
              <div className="absolute left-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity">
                <div className="rounded-md border bg-background py-1 shadow-md min-w-[180px]">
                  {researchItems.map((item) => (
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
              </div>
            </div>
            {/* About dropdown */}
            <div className="relative group">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                  isActiveInGroup(pathname, aboutItems)
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground"
                )}
                aria-expanded="false"
                aria-haspopup="true"
                aria-label="About submenu"
              >
                About
                <ChevronDown className="h-4 w-4" aria-hidden />
              </button>
              <div className="absolute left-0 top-full pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity">
                <div className="rounded-md border bg-background py-1 shadow-md min-w-[160px]">
                  {aboutItems.map((item) => (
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
              </div>
            </div>
            <Link
              href="/publications"
              className={cn(
                "px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                pathname === "/publications" ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
              aria-current={pathname === "/publications" ? "page" : undefined}
            >
              Publications
            </Link>
            <Link
              href="/gallery"
              className={cn(
                "px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                pathname === "/gallery" ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
              aria-current={pathname === "/gallery" ? "page" : undefined}
            >
              Gallery
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        {/* Mobile Navigation - slide-down animation instead of jump */}
        <nav
          id="mobile-menu"
          className={cn(
            "md:hidden overflow-hidden transition-[max-height,opacity,padding] duration-300 ease-out",
            mobileMenuOpen ? "max-h-[80vh] opacity-100 py-4" : "max-h-0 opacity-0 py-0 pointer-events-none"
          )}
          aria-label="Mobile navigation"
          aria-hidden={!mobileMenuOpen}
        >
          <div className="space-y-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                pathname === "/" ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              Home
            </Link>
            {/* Research expandable - smooth height transition to prevent jump */}
            <div className="overflow-hidden">
              <button
                type="button"
                onClick={() => setResearchOpen(!researchOpen)}
                className={cn(
                  "flex w-full items-center justify-between px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                  isActiveInGroup(pathname, researchItems) ? "text-primary bg-primary/10" : "text-muted-foreground"
                )}
                aria-expanded={researchOpen}
              >
                Research
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", researchOpen && "rotate-180")} />
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-300 ease-out",
                  researchOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
              >
                <div className="overflow-hidden">
                <div className="pl-4 pt-1 space-y-1">
                  {researchItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "block px-3 py-2 text-sm transition-colors hover:text-primary rounded-md",
                        pathname === item.href ? "text-primary font-medium" : "text-muted-foreground"
                      )}
                      aria-current={pathname === item.href ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                </div>
              </div>
            </div>
            {/* About expandable - smooth height transition */}
            <div className="overflow-hidden">
              <button
                type="button"
                onClick={() => setAboutOpen(!aboutOpen)}
                className={cn(
                  "flex w-full items-center justify-between px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                  isActiveInGroup(pathname, aboutItems) ? "text-primary bg-primary/10" : "text-muted-foreground"
                )}
                aria-expanded={aboutOpen}
              >
                About
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", aboutOpen && "rotate-180")} />
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-300 ease-out",
                  aboutOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
              >
                <div className="overflow-hidden">
                <div className="pl-4 pt-1 space-y-1">
                  {aboutItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "block px-3 py-2 text-sm transition-colors hover:text-primary rounded-md",
                        pathname === item.href ? "text-primary font-medium" : "text-muted-foreground"
                      )}
                      aria-current={pathname === item.href ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                </div>
              </div>
            </div>
            <Link
              href="/publications"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                pathname === "/publications" ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
              aria-current={pathname === "/publications" ? "page" : undefined}
            >
              Publications
            </Link>
            <Link
              href="/gallery"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
                pathname === "/gallery" ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
              aria-current={pathname === "/gallery" ? "page" : undefined}
            >
              Gallery
            </Link>
          </div>
        </nav>
      </div>
      {showLeafSeparator && (
        <div
          className="h-10 -mt-2 -mb-3 relative z-10"
          style={{
            backgroundImage: "url(/leaf-rows-repeat.png)",
            backgroundRepeat: "repeat-x",
            backgroundPosition: "center",
            backgroundSize: "auto 40px",
            opacity: 0.85,
          }}
          aria-hidden="true"
        />
      )}
    </header>
  )
}
