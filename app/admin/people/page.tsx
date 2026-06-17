import { createClient } from "@/lib/supabase/server"
import PeopleClient from "@/components/people/PeopleClient"
import { getAffiliationOrganizations } from "@/lib/db/queries"

export const dynamic = 'force-dynamic'

export default async function AdminPeoplePage() {
  const supabase = await createClient()
  
  const [{ data: people }, affiliationOrganizations] = await Promise.all([
    supabase
      .from('people')
      .select('*')
      .order('first_name', { ascending: true }),
    getAffiliationOrganizations(),
  ])

  return <PeopleClient initialPeople={people || []} affiliationOrganizations={affiliationOrganizations} />
}
