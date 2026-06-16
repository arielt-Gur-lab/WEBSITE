import { ExternalLink, Mail, Phone } from "lucide-react"
import { getSafeSocialUrl } from "@/lib/utils/url"
import type { PersonProfileRow } from "@/lib/constants/people"

type ProfileContactLinksProps = {
  profile: Pick<
    PersonProfileRow,
    | "entity_type"
    | "email"
    | "phone"
    | "orcid"
    | "linkedin_url"
    | "researchgate_url"
    | "googlescholar_url"
  >
}

type LinkItem = {
  href: string
  label: string
  external?: boolean
}

export default function ProfileContactLinks({ profile }: ProfileContactLinksProps) {
  const isOrganization = (profile.entity_type ?? "person") === "organization"
  const linkedin = getSafeSocialUrl(profile.linkedin_url)
  const researchgate = getSafeSocialUrl(profile.researchgate_url)
  const googlescholar = getSafeSocialUrl(profile.googlescholar_url)

  const links: LinkItem[] = []

  if (profile.email) {
    links.push({ href: `mailto:${profile.email}`, label: profile.email })
  }
  if (profile.phone) {
    links.push({ href: `tel:${profile.phone}`, label: profile.phone })
  }
  if (profile.orcid) {
    links.push({
      href: `https://orcid.org/${profile.orcid}`,
      label: `ORCID: ${profile.orcid}`,
      external: true,
    })
  }
  if (linkedin) {
    links.push({
      href: linkedin,
      label: isOrganization ? "Website" : "LinkedIn",
      external: true,
    })
  }
  if (researchgate) {
    links.push({ href: researchgate, label: "ResearchGate", external: true })
  }
  if (googlescholar) {
    links.push({ href: googlescholar, label: "Google Scholar", external: true })
  }

  if (links.length === 0) return null

  return (
    <div className="rounded-xl border bg-card p-5 mt-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
        Contact &amp; links
      </h2>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={`${link.label}-${link.href}`}>
            <a
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              {link.href.startsWith("mailto:") ? (
                <Mail className="h-4 w-4 shrink-0" aria-hidden />
              ) : link.href.startsWith("tel:") ? (
                <Phone className="h-4 w-4 shrink-0" aria-hidden />
              ) : (
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
              )}
              <span>{link.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
