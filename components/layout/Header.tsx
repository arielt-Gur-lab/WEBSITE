"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Menu, ChevronDown, Search } from "lucide-react"
import { NavDropdown } from "./NavDropdown"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { DEFAULT_SITE_LOGO } from "@/lib/site-brand"

const aboutItems = [
  { href: "/people", label: "People" },
  { href: "/collaborators", label: "Collaborators" },
  { href: "/join", label: "Join Us" },
]

function isActiveInGroup(pathname: string, items: { href: string }[]) {
  return items.some((item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)))
}

function navLinkClass(pathname: string, href: string, matchPrefix = false) {
  const active = matchPrefix
    ? pathname === href || pathname.startsWith(`${href}/`)
    : pathname === href
  return cn(
    "px-3 py-2 text-sm font-medium transition-colors hover:text-primary rounded-md",
    active ? "text-primary bg-primary/10" : "text-muted-foreground"
  )
}

export default function Header({ logoUrl = DEFAULT_SITE_LOGO }: { logoUrl?: string }) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <header className="sticky top-0 z-[40] w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-visible" role="banner">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center space-x-3" aria-label="Plant Pathology Lab Home">
              <img 
                src={logoUrl} 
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
              className={navLinkClass(pathname, "/")}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              Home
            </Link>
            <Link
              href="/projects"
              className={navLinkClass(pathname, "/projects", true)}
              aria-current={pathname.startsWith("/projects") ? "page" : undefined}
            >
              Projects
            </Link>
            <Link
              href="/capabilities"
              className={navLinkClass(pathname, "/capabilities", true)}
              aria-current={pathname.startsWith("/capabilities") ? "page" : undefined}
            >
              Capabilities
            </Link>
            <NavDropdown
              label="About"
              items={aboutItems}
              pathname={pathname}
              isActive={isActiveInGroup(pathname, aboutItems)}
              ariaLabel="About submenu"
            />
            <Link
              href="/publications"
              className={navLinkClass(pathname, "/publications")}
              aria-current={pathname === "/publications" ? "page" : undefined}
            >
              Publications
            </Link>
            <Link
              href="/gallery"
              className={navLinkClass(pathname, "/gallery")}
              aria-current={pathname === "/gallery" ? "page" : undefined}
            >
              Gallery
            </Link>
            <Link
              href="/search"
              className={cn(navLinkClass(pathname, "/search"), "inline-flex items-center gap-1.5")}
              aria-current={pathname === "/search" ? "page" : undefined}
            >
              <Search className="h-4 w-4" aria-hidden />
              Search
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

        {/* Mobile Navigation */}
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
              className={cn("block", navLinkClass(pathname, "/"))}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              Home
            </Link>
            <Link
              href="/projects"
              onClick={() => setMobileMenuOpen(false)}
              className={cn("block", navLinkClass(pathname, "/projects", true))}
              aria-current={pathname.startsWith("/projects") ? "page" : undefined}
            >
              Projects
            </Link>
            <Link
              href="/capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className={cn("block", navLinkClass(pathname, "/capabilities", true))}
              aria-current={pathname.startsWith("/capabilities") ? "page" : undefined}
            >
              Capabilities
            </Link>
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
              className={cn("block", navLinkClass(pathname, "/publications"))}
              aria-current={pathname === "/publications" ? "page" : undefined}
            >
              Publications
            </Link>
            <Link
              href="/gallery"
              onClick={() => setMobileMenuOpen(false)}
              className={cn("block", navLinkClass(pathname, "/gallery"))}
              aria-current={pathname === "/gallery" ? "page" : undefined}
            >
              Gallery
            </Link>
            <Link
              href="/search"
              onClick={() => setMobileMenuOpen(false)}
              className={cn("flex items-center gap-2", navLinkClass(pathname, "/search"))}
              aria-current={pathname === "/search" ? "page" : undefined}
            >
              <Search className="h-4 w-4" aria-hidden />
              Search
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
