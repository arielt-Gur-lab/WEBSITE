export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      themes: {
        Row: {
          id: string
          slug: string
          name: string
          description: string
          icon: string | null
          order: number
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description: string
          icon?: string | null
          order?: number
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          description?: string
          icon?: string | null
          order?: number
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      projects: {
        Row: {
          id: string
          slug: string
          title: string
          description: string
          theme_id: string | null
          status: 'active' | 'completed' | 'paused'
          start_date: string | null
          end_date: string | null
          funding: string | null
          image_url: string | null
          image_display_width: number | null
          image_display_height: number | null
          intro_text: string | null
          content: string | null
          cta_heading: string | null
          cta_text: string | null
          cta_button_label: string | null
          cta_button_url: string | null
          findings: string | null
          external_url: string | null
          grant_url: string | null
          display_order: number
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          slug: string
          title: string
          description: string
          theme_id?: string | null
          status?: 'active' | 'completed' | 'paused'
          start_date?: string | null
          end_date?: string | null
          funding?: string | null
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          intro_text?: string | null
          content?: string | null
          cta_heading?: string | null
          cta_text?: string | null
          cta_button_label?: string | null
          cta_button_url?: string | null
          findings?: string | null
          external_url?: string | null
          grant_url?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          description?: string
          theme_id?: string | null
          status?: 'active' | 'completed' | 'paused'
          start_date?: string | null
          end_date?: string | null
          funding?: string | null
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          intro_text?: string | null
          content?: string | null
          cta_heading?: string | null
          cta_text?: string | null
          cta_button_label?: string | null
          cta_button_url?: string | null
          findings?: string | null
          external_url?: string | null
          grant_url?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      project_people: {
        Row: {
          project_id: string
          person_id: string
          relationship_role: 'collaborator' | 'acknowledged' | 'company_university' | 'other_researcher'
          relationship_title: string | null
          relationship_note: string | null
          display_order: number
        }
        Insert: {
          project_id: string
          person_id: string
          relationship_role?: 'collaborator' | 'acknowledged' | 'company_university' | 'other_researcher'
          relationship_title?: string | null
          relationship_note?: string | null
          display_order?: number
        }
        Update: {
          project_id?: string
          person_id?: string
          relationship_role?: 'collaborator' | 'acknowledged' | 'company_university' | 'other_researcher'
          relationship_title?: string | null
          relationship_note?: string | null
          display_order?: number
        }
      }
      people: {
        Row: {
          id: string
          slug: string
          entity_type: 'person' | 'organization'
          organization_kind: 'university' | 'institution' | null
          display_name: string | null
          first_name: string | null
          last_name: string | null
          email: string | null
          affiliation_id: string | null
          lab_role: 'pi' | 'postdoc' | 'phd_student' | 'msc_student' | 'tech' | 'alumni' | 'research_assistant' | 'lab_manager' | 'undergraduate' | 'visiting_scientist' | null
          orcid: string | null
          bio: string | null
          image_url: string | null
          image_display_width: number | null
          image_display_height: number | null
          joined_year: number | null
          left_year: number | null
          is_alumni: boolean
          display_order: number
          phone: string | null
          professional_title: string | null
          linkedin_url: string | null
          researchgate_url: string | null
          googlescholar_url: string | null
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          slug: string
          entity_type?: 'person' | 'organization'
          organization_kind?: 'university' | 'institution' | null
          display_name?: string | null
          first_name?: string | null
          last_name?: string | null
          email?: string | null
          affiliation_id?: string | null
          lab_role?: 'pi' | 'postdoc' | 'phd_student' | 'msc_student' | 'tech' | 'alumni' | 'research_assistant' | 'lab_manager' | 'undergraduate' | 'visiting_scientist' | null
          orcid?: string | null
          bio?: string | null
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          joined_year?: number | null
          left_year?: number | null
          is_alumni?: boolean
          display_order?: number
          phone?: string | null
          professional_title?: string | null
          linkedin_url?: string | null
          researchgate_url?: string | null
          googlescholar_url?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          slug?: string
          entity_type?: 'person' | 'organization'
          organization_kind?: 'university' | 'institution' | null
          display_name?: string | null
          first_name?: string | null
          last_name?: string | null
          email?: string | null
          affiliation_id?: string | null
          lab_role?: 'pi' | 'postdoc' | 'phd_student' | 'msc_student' | 'tech' | 'alumni' | 'research_assistant' | 'lab_manager' | 'undergraduate' | 'visiting_scientist' | null
          orcid?: string | null
          bio?: string | null
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          joined_year?: number | null
          left_year?: number | null
          is_alumni?: boolean
          display_order?: number
          phone?: string | null
          professional_title?: string | null
          linkedin_url?: string | null
          researchgate_url?: string | null
          googlescholar_url?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      publications: {
        Row: {
          id: string
          doi: string | null
          title: string
          authors: string[]
          journal: string
          year: number
          volume: string | null
          pages: string | null
          abstract: string | null
          citation_string: string
          pdf_url: string | null
          external_url: string | null
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          doi?: string | null
          title: string
          authors: string[]
          journal: string
          year: number
          volume?: string | null
          pages?: string | null
          abstract?: string | null
          citation_string: string
          pdf_url?: string | null
          external_url?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          doi?: string | null
          title?: string
          authors?: string[]
          journal?: string
          year?: number
          volume?: string | null
          pages?: string | null
          abstract?: string | null
          citation_string?: string
          pdf_url?: string | null
          external_url?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      capabilities: {
        Row: {
          id: string
          slug: string
          name: string
          description: string
          category: string
          equipment: string[] | null
          image_url: string | null
          image_display_width: number | null
          image_display_height: number | null
          intro_text: string | null
          content: string | null
          cta_heading: string | null
          cta_text: string | null
          cta_button_label: string | null
          cta_button_url: string | null
          display_order: number
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description: string
          category: string
          equipment?: string[] | null
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          intro_text?: string | null
          content?: string | null
          cta_heading?: string | null
          cta_text?: string | null
          cta_button_label?: string | null
          cta_button_url?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          description?: string
          category?: string
          equipment?: string[] | null
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          intro_text?: string | null
          content?: string | null
          cta_heading?: string | null
          cta_text?: string | null
          cta_button_label?: string | null
          cta_button_url?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      pathogens: {
        Row: {
          id: string
          scientific_name: string
          common_name: string | null
          taxonomy: Json | null
          description: string | null
        }
        Insert: {
          id?: string
          scientific_name: string
          common_name?: string | null
          taxonomy?: Json | null
          description?: string | null
        }
        Update: {
          id?: string
          scientific_name?: string
          common_name?: string | null
          taxonomy?: Json | null
          description?: string | null
        }
      }
      host_plants: {
        Row: {
          id: string
          scientific_name: string
          common_name: string
          crop_type: string | null
          description: string | null
        }
        Insert: {
          id?: string
          scientific_name: string
          common_name: string
          crop_type?: string | null
          description?: string | null
        }
        Update: {
          id?: string
          scientific_name?: string
          common_name?: string
          crop_type?: string | null
          description?: string | null
        }
      }
      news_items: {
        Row: {
          id: string
          slug: string
          title: string
          summary: string
          content: string
          published_date: string
          image_url: string | null
          image_display_width: number | null
          image_display_height: number | null
          linked_project_id: string | null
          linked_publication_id: string | null
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          slug: string
          title: string
          summary: string
          content: string
          published_date: string
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          linked_project_id?: string | null
          linked_publication_id?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          summary?: string
          content?: string
          published_date?: string
          image_url?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          linked_project_id?: string | null
          linked_publication_id?: string | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
      }
      gallery_images: {
        Row: {
          id: string
          title: string
          description: string | null
          image_url: string
          thumbnail_url: string | null
          category: string
          taken_date: string | null
          photographer: string | null
          tags: string[]
          display_order: number
          is_featured: boolean
          created_at: string
          updated_at: string
          updated_by: string | null
          image_display_width: number | null
          image_display_height: number | null
          project_id: string | null
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          image_url: string
          thumbnail_url?: string | null
          category?: string
          taken_date?: string | null
          photographer?: string | null
          tags?: string[]
          display_order?: number
          is_featured?: boolean
          created_at?: string
          updated_at?: string
          updated_by?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          project_id?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          image_url?: string
          thumbnail_url?: string | null
          category?: string
          taken_date?: string | null
          photographer?: string | null
          tags?: string[]
          display_order?: number
          is_featured?: boolean
          created_at?: string
          updated_at?: string
          updated_by?: string | null
          image_display_width?: number | null
          image_display_height?: number | null
          project_id?: string | null
        }
      }
      admin_activity_log: {
        Row: {
          id: string
          action: string
          entity_type: string
          entity_id: string | null
          entity_label: string
          user_id: string | null
          user_email: string
          details: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          action: string
          entity_type: string
          entity_id?: string | null
          entity_label: string
          user_id?: string | null
          user_email: string
          details?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          action?: string
          entity_type?: string
          entity_id?: string | null
          entity_label?: string
          user_id?: string | null
          user_email?: string
          details?: Json | null
          created_at?: string
        }
      }
      uploaded_images: {
        Row: {
          id: string
          path: string
          url: string
          file_name: string | null
          display_name: string | null
          category: string | null
          content_type: string | null
          size_bytes: number | null
          uploaded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          path: string
          url: string
          file_name?: string | null
          display_name?: string | null
          category?: string | null
          content_type?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          path?: string
          url?: string
          file_name?: string | null
          display_name?: string | null
          category?: string | null
          content_type?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
          created_at?: string
        }
      }
      admin_allowlist: {
        Row: {
          id: string
          email: string
          added_at: string
          added_by: string | null
          role: 'admin' | 'assistant_admin' | 'lab_partner'
        }
        Insert: {
          id?: string
          email: string
          added_at?: string
          added_by?: string | null
          role?: 'admin' | 'assistant_admin' | 'lab_partner'
        }
        Update: {
          id?: string
          email?: string
          added_at?: string
          added_by?: string | null
          role?: 'admin' | 'assistant_admin' | 'lab_partner'
        }
      }
      admin_project_access: {
        Row: {
          admin_allowlist_id: string
          project_id: string
        }
        Insert: {
          admin_allowlist_id: string
          project_id: string
        }
        Update: {
          admin_allowlist_id?: string
          project_id?: string
        }
      }
      doi_cache: {
        Row: {
          doi: string
          metadata: Json
          fetched_at: string
        }
        Insert: {
          doi: string
          metadata: Json
          fetched_at?: string
        }
        Update: {
          doi?: string
          metadata?: Json
          fetched_at?: string
        }
      }
      site_settings: {
        Row: {
          key: string
          value: string
          updated_at: string
        }
        Insert: {
          key: string
          value: string
          updated_at?: string
        }
        Update: {
          key?: string
          value?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      lab_role: 'pi' | 'postdoc' | 'phd_student' | 'msc_student' | 'tech' | 'alumni' | 'research_assistant' | 'lab_manager' | 'undergraduate' | 'visiting_scientist'
      profile_entity_type: 'person' | 'organization'
      organization_kind: 'university' | 'institution'
      relationship_role: 'collaborator' | 'acknowledged' | 'company_university' | 'other_researcher'
      project_status: 'active' | 'completed' | 'paused'
      admin_role: 'admin' | 'assistant_admin' | 'lab_partner'
    }
  }
}
