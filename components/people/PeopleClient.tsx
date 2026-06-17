"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportPeople, importPeople } from "@/lib/actions/export-import"
import PersonDialog from "@/components/people/PersonDialog"
import DeletePersonDialog from "@/components/people/DeletePersonDialog"
import { getProfileDisplayName, LAB_ROLE_LABELS, LAB_ROLE_ORDER, getProfilePath } from "@/lib/constants/people"

interface Person {
  id: string
  entity_type?: "person" | "organization"
  organization_kind?: "university" | "institution" | null
  display_name?: string | null
  affiliation_id?: string | null
  first_name: string | null
  last_name: string | null
  slug: string
  lab_role: string | null
  email: string | null
  orcid: string | null
  bio: string | null
  image_url: string | null
  joined_year: number | null
  left_year: number | null
  is_alumni: boolean
  professional_title?: string | null
}

interface PeopleClientProps {
  initialPeople: Person[]
  affiliationOrganizations: { id: string; display_name: string | null; slug: string }[]
}

export default function PeopleClient({
  initialPeople,
  affiliationOrganizations,
}: PeopleClientProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [createEntityType, setCreateEntityType] = useState<"person" | "organization">("person")
  const [createPersonKind, setCreatePersonKind] = useState<"lab_member" | "external">("lab_member")
  const [editPerson, setEditPerson] = useState<Person | null>(null)
  const [deletePerson, setDeletePerson] = useState<Person | null>(null)

  const people = initialPeople.filter((p) => (p.entity_type ?? "person") === "person")
  const labPeople = people.filter((person) => !!person.lab_role)
  const externalPeople = people.filter((person) => !person.lab_role)
  const organizations = initialPeople.filter((p) => p.entity_type === "organization")

  const grouped = labPeople.reduce((acc, person) => {
    const role = person.lab_role ?? "phd_student"
    if (!acc[role]) acc[role] = []
    acc[role].push(person)
    return acc
  }, {} as Record<string, Person[]>)

  const openCreate = (
    entityType: "person" | "organization",
    personKind: "lab_member" | "external" = "lab_member"
  ) => {
    setCreateEntityType(entityType)
    setCreatePersonKind(personKind)
    setCreateOpen(true)
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">People & Profiles</h1>
            <p className="text-muted-foreground">
              Manage lab members, collaborators, organizations, and other profiles used across the site.
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <ExportButton
              onExport={exportPeople}
              label="Export"
              filename={`people-${new Date().toISOString().slice(0, 10)}.json`}
            />
            <ImportButton
              onImport={importPeople}
              label="Import"
              confirmMessage="This will replace all people profiles. Continue?"
            />
            <Button variant="outline" onClick={() => openCreate("organization")}>
              <Plus className="h-4 w-4 mr-2" />
              Add Organization
            </Button>
            <Button variant="outline" onClick={() => openCreate("person", "external")}>
              <Plus className="h-4 w-4 mr-2" />
              Add External Collaborator
            </Button>
            <Button onClick={() => openCreate("person")}>
              <Plus className="h-4 w-4 mr-2" />
              Add Person
            </Button>
          </div>
        </div>

        {initialPeople.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground mb-4">No profiles yet.</p>
              <div className="flex justify-center gap-2">
                <Button variant="outline" onClick={() => openCreate("organization")}>
                  Add Organization
                </Button>
                <Button onClick={() => openCreate("person")}>
                  Add Person
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {LAB_ROLE_ORDER.map((role) =>
              grouped[role] ? (
                <Card key={role}>
                  <CardHeader>
                    <CardTitle>
                      {LAB_ROLE_LABELS[role] || role} ({grouped[role].length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {grouped[role].map((person) => (
                        <ProfileRow
                          key={person.id}
                          person={person}
                          onEdit={() => setEditPerson(person)}
                          onDelete={() => setDeletePerson(person)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : null
            )}

            {externalPeople.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>External collaborators ({externalPeople.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {externalPeople.map((person) => (
                      <ProfileRow
                        key={person.id}
                        person={person}
                        onEdit={() => setEditPerson(person)}
                        onDelete={() => setDeletePerson(person)}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {organizations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Organizations ({organizations.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {organizations.map((org) => (
                      <ProfileRow
                        key={org.id}
                        person={org}
                        onEdit={() => setEditPerson(org)}
                        onDelete={() => setDeletePerson(org)}
                        isOrganization
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      <PersonDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultEntityType={createEntityType}
        defaultPersonKind={createPersonKind}
        affiliationOrganizations={affiliationOrganizations}
      />
      <PersonDialog
        person={editPerson}
        open={!!editPerson}
        onOpenChange={(open) => !open && setEditPerson(null)}
        affiliationOrganizations={affiliationOrganizations}
      />
      {deletePerson && (
        <DeletePersonDialog
          personId={deletePerson.id}
          personName={getProfileDisplayName({
            entity_type: (deletePerson.entity_type ?? "person") as "person" | "organization",
            display_name: deletePerson.display_name ?? null,
            first_name: deletePerson.first_name,
            last_name: deletePerson.last_name,
          })}
          open={!!deletePerson}
          onOpenChange={(open) => !open && setDeletePerson(null)}
        />
      )}
    </>
  )
}

function ProfileRow({
  person,
  onEdit,
  onDelete,
  isOrganization = false,
}: {
  person: Person
  onEdit: () => void
  onDelete: () => void
  isOrganization?: boolean
}) {
  const name = getProfileDisplayName({
    entity_type: (person.entity_type ?? "person") as "person" | "organization",
    display_name: person.display_name ?? null,
    first_name: person.first_name,
    last_name: person.last_name,
  })

  return (
    <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-medium">{name}</h3>
            {isOrganization && <Badge variant="secondary">Organization</Badge>}
            {!isOrganization && !person.lab_role && <Badge variant="outline">External collaborator</Badge>}
            <Link
              href={getProfilePath({
                entity_type: (person.entity_type ?? "person") as "person" | "organization",
                organization_kind: person.organization_kind ?? null,
                slug: person.slug,
              })}
              target="_blank"
              className="text-xs text-primary hover:underline inline-flex items-center gap-1"
            >
              View profile <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          {person.professional_title && (
            <p className="text-sm text-muted-foreground mb-1">{person.professional_title}</p>
          )}
          {person.bio && (
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{person.bio.replace(/[#*_`]/g, "").slice(0, 200)}</p>
          )}
          <div className="flex gap-3 text-xs text-muted-foreground flex-wrap">
            {person.email && <span>{person.email}</span>}
            {person.orcid && <span>ORCID: {person.orcid}</span>}
            {!isOrganization && person.joined_year && <span>Joined: {person.joined_year}</span>}
            <span>{getProfilePath({
              entity_type: (person.entity_type ?? "person") as "person" | "organization",
              organization_kind: person.organization_kind ?? null,
              slug: person.slug,
            })}</span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Pencil className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete}>
            <Trash2 className="h-4 w-4 mr-1" />
            Remove
          </Button>
        </div>
      </div>
    </div>
  )
}
