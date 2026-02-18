'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { generateAPACitation } from '@/lib/utils/citation'

export async function savePublicationFromDOI(metadata: {
  title: string
  authors: string[]
  journal: string
  year: number
  volume?: string
  pages?: string
  abstract?: string
  doi: string
}) {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Generate citation string
  const citation_string = generateAPACitation(metadata)

  // Prepare publication data
  const publicationData = {
    doi: metadata.doi,
    title: metadata.title,
    authors: metadata.authors,
    journal: metadata.journal,
    year: metadata.year,
    volume: metadata.volume || null,
    pages: metadata.pages || null,
    abstract: metadata.abstract || null,
    citation_string,
    updated_by: user.id,
  }

  // Save publication (type assertion for Supabase client)
  const { data, error } = await supabase
    .from('publications')
    // @ts-ignore - Supabase type generation issue
    .insert(publicationData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Revalidate publications page
  revalidatePath('/publications')
  
  return { data, error: null }
}

export async function updatePublication(id: string, updates: any) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const updateData = {
    ...updates,
    updated_by: user.id,
  }

  const { data, error } = await supabase
    .from('publications')
    // @ts-ignore - Supabase type generation issue
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/publications')
  
  return { data, error: null }
}

export async function deletePublication(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('publications')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/publications')
  
  return { error: null }
}
