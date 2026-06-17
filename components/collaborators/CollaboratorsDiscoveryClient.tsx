"use client"

import Link from "next/link"
import { useCallback, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Building2, GraduationCap, UserRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProfileWithAffiliation } from "@/lib/db/queries"
import {
  getProfileDisplayName,
  getProfilePath,
  getProfileSubtitle,
  type PersonProfileRow,
} from "@/lib/constants/people"

type Profile = ProfileWithAffiliation
type ProfileFilter = "all" | "people" | "universities" | "institutions"

interface CollaboratorsDiscoveryClientProps {
  profiles: Profile[]
  initialType: ProfileFilter
}

const FILTERS: { value: ProfileFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "people", label: "People" },
  { value: "universities", label: "Universities" },
  { value: "institutions", label: "Institutions & companies" },
]

function getProfileKind(profile: Profile) {
  if ((profile.entity_type ?? "person") === "person") {
    return "External person"
  }
  return profile.organization_kind === "university" ? "University" : "Institution / company"
}

function matchesFilter(profile: Profile, filter: ProfileFilter) {
  if (filter === "all") return true
  if (filter === "people") return (profile.entity_type ?? "person") === "person"
  if (filter === "universities") {
    return profile.entity_type === "organization" && profile.organization_kind === "university"
  }
  return profile.entity_type === "organization" && (profile.organization_kind ?? "institution") === "institution"
}

function ProfileIcon({ profile }: { profile: Profile }) {
  if ((profile.entity_type ?? "person") === "person") {
    return <UserRound className="h-5 w-5" aria-hidden />
  }
  if (profile.organization_kind === "university") {
    return <GraduationCap className="h-5 w-5" aria-hidden />
  }
  return <Building2 className="h-5 w-5" aria-hidden />
}

export default function CollaboratorsDiscoveryClient({
  profiles,
  initialType,
}: CollaboratorsDiscoveryClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [filter, setFilter] = useState<ProfileFilter>(initialType)

  const setType = useCallback(
    (nextFilter: ProfileFilter) => {
      setFilter(nextFilter)
      const params = new URLSearchParams(searchParams.toString())
      if (nextFilter === "all") params.delete("type")
      else params.set("type", nextFilter)
      const qs = params.toString()
      router.replace(qs ? `/collaborators?${qs}` : "/collaborators", { scroll: false })
    },
    [router, searchParams]
  )

  const visibleProfiles = useMemo(
    () => profiles.filter((profile) => matchesFilter(profile, filter)),
    [profiles, filter]
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Button
            key={item.value}
            type="button"
            variant={filter === item.value ? "default" : "outline"}
            onClick={() => setType(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {visibleProfiles.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <p className="text-lg font-medium">No collaborators found.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Add external collaborators or organizations in the admin People section to populate this page.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleProfiles.map((profile) => {
            const profileRow = profile as PersonProfileRow
            const name = getProfileDisplayName(profileRow)
            const subtitle = getProfileSubtitle(profileRow)

            return (
              <Link
                key={profile.id}
                href={getProfilePath(profileRow)}
                className="block rounded-lg focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 rounded-full bg-primary/10 p-2 text-primary">
                        <ProfileIcon profile={profile} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-xl">{name}</CardTitle>
                        {subtitle && (
                          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
                        )}
                        {profile.affiliation && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {profile.affiliation.display_name}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Badge variant="outline">{getProfileKind(profile)}</Badge>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
