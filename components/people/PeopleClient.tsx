"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { ExportButton, ImportButton } from "@/components/admin/ExportImportButtons"
import { exportPeople, importPeople } from "@/lib/actions/export-import"
import PersonDialog from "@/components/people/PersonDialog"
import DeletePersonDialog from "@/components/people/DeletePersonDialog"

interface Person {
  id: string
  first_name: string
  last_name: string
  slug: string
  lab_role: string
  email: string | null
  orcid: string | null
  bio: string | null
  image_url: string | null
  joined_year: number
  left_year: number | null
  is_alumni: boolean
}

interface PeopleClientProps {
  initialPeople: Person[]
}

const ROLE_LABELS: Record<string, string> = {
  'pi': 'Principal Investigator',
  'postdoc': 'Postdoctoral Researcher',
  'phd_student': 'PhD Student',
  'msc_student': 'MSc Student',
  'research_assistant': 'Research Assistant',
  'tech': 'Lab Technician',
  'alumni': 'Alumni',
}

const ROLE_ORDER = ['pi', 'postdoc', 'phd_student', 'msc_student', 'research_assistant', 'tech', 'alumni']

export default function PeopleClient({ initialPeople }: PeopleClientProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [editPerson, setEditPerson] = useState<Person | null>(null)
  const [deletePerson, setDeletePerson] = useState<Person | null>(null)

  // Group by role
  const grouped = initialPeople.reduce((acc, person) => {
    if (!acc[person.lab_role]) acc[person.lab_role] = []
    acc[person.lab_role].push(person)
    return acc
  }, {} as Record<string, Person[]>)

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">People</h1>
            <p className="text-muted-foreground">Manage lab members and alumni</p>
          </div>
          <div className="flex gap-2">
            <ExportButton
              onExport={exportPeople}
              label="Export"
              filename={`people-${new Date().toISOString().slice(0, 10)}.json`}
            />
            <ImportButton
              onImport={importPeople}
              label="Import"
              confirmMessage="This will replace all people. Continue?"
            />
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Person
            </Button>
          </div>
        </div>

        {initialPeople.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground mb-4">No team members yet.</p>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Person
              </Button>
            </CardContent>
          </Card>
        ) : (
          ROLE_ORDER.map((role) => grouped[role] && (
            <Card key={role}>
              <CardHeader>
                <CardTitle>{ROLE_LABELS[role] || role} ({grouped[role].length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {grouped[role].map((person) => (
                    <div key={person.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-medium mb-1">{person.first_name} {person.last_name}</h3>
                          {person.bio && (
                            <p className="text-sm text-muted-foreground mb-2">{person.bio.slice(0, 200)}</p>
                          )}
                          <div className="flex gap-3 text-xs text-muted-foreground">
                            {person.email && <span>{person.email}</span>}
                            {person.orcid && <span>ORCID: {person.orcid}</span>}
                            <span>Joined: {person.joined_year}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setEditPerson(person)}>
                            <Pencil className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setDeletePerson(person)}>
                            <Trash2 className="h-4 w-4 mr-1" />
                            Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <PersonDialog open={createOpen} onOpenChange={setCreateOpen} />
      <PersonDialog person={editPerson} open={!!editPerson} onOpenChange={(open) => !open && setEditPerson(null)} />
      {deletePerson && (
        <DeletePersonDialog
          personId={deletePerson.id}
          personName={`${deletePerson.first_name} ${deletePerson.last_name}`}
          open={!!deletePerson}
          onOpenChange={(open) => !open && setDeletePerson(null)}
        />
      )}
    </>
  )
}
