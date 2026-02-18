import { createClient } from "@/lib/supabase/server"
import PeopleClient from "@/components/people/PeopleClient"

export const dynamic = 'force-dynamic'

export default async function AdminPeoplePage() {
  const supabase = await createClient()
  
  const { data: people } = await supabase
    .from('people')
    .select('*')
    .order('first_name', { ascending: true })

  return <PeopleClient initialPeople={people || []} />
}
