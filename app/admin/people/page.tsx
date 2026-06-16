import { createClient } from "@/lib/supabase/server"
import PeopleClient from "@/components/people/PeopleClient"
import { getUniversityOrganizations } from "@/lib/db/queries"

export const dynamic = 'force-dynamic'

export default async function AdminPeoplePage() {
  const supabase = await createClient()
  
  const [{ data: people }, universities] = await Promise.all([
    supabase
      .from('people')
      .select('*')
      .order('first_name', { ascending: true }),
    getUniversityOrganizations(),
  ])

  return <PeopleClient initialPeople={people || []} universities={universities} />
}
