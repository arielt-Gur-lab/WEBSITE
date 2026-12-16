-- =============================================================================
-- Gur Lab Website - Full Database Setup
-- =============================================================================
-- Run this file once in Supabase SQL Editor for a fresh install.
-- Alternative: Run migrations 001-015 in order for versioned deploys.
-- After running, execute supabase/seed.sql (add admin email to allowlist).
-- =============================================================================

-- === 001: Initial schema ===
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
CREATE TYPE lab_role AS ENUM ('pi', 'postdoc', 'phd_student', 'msc_student', 'tech', 'alumni');
CREATE TYPE project_status AS ENUM ('active', 'completed', 'paused');

-- Themes table
CREATE TABLE themes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT,
  "order" INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  theme_id UUID REFERENCES themes(id) ON DELETE SET NULL,
  status project_status DEFAULT 'active',
  start_date DATE,
  end_date DATE,
  funding TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- People table
CREATE TABLE people (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  lab_role lab_role NOT NULL,
  orcid TEXT,
  bio TEXT,
  image_url TEXT,
  joined_year INT NOT NULL,
  left_year INT,
  is_alumni BOOLEAN DEFAULT FALSE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Publications table
CREATE TABLE publications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doi TEXT UNIQUE,
  title TEXT NOT NULL,
  authors TEXT[] NOT NULL,
  journal TEXT NOT NULL,
  year INT NOT NULL,
  volume TEXT,
  pages TEXT,
  abstract TEXT,
  citation_string TEXT NOT NULL,
  pdf_url TEXT,
  external_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Capabilities table
CREATE TABLE capabilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  equipment TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Pathogens table
CREATE TABLE pathogens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scientific_name TEXT UNIQUE NOT NULL,
  common_name TEXT,
  taxonomy JSONB,
  description TEXT
);

-- Host plants table
CREATE TABLE host_plants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scientific_name TEXT UNIQUE NOT NULL,
  common_name TEXT NOT NULL,
  crop_type TEXT,
  description TEXT
);

-- News items table
CREATE TABLE news_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  published_date DATE NOT NULL,
  image_url TEXT,
  linked_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  linked_publication_id UUID REFERENCES publications(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Junction tables
CREATE TABLE project_people (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  person_id UUID REFERENCES people(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, person_id)
);

CREATE TABLE publication_themes (
  publication_id UUID REFERENCES publications(id) ON DELETE CASCADE,
  theme_id UUID REFERENCES themes(id) ON DELETE CASCADE,
  PRIMARY KEY (publication_id, theme_id)
);

CREATE TABLE publication_projects (
  publication_id UUID REFERENCES publications(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  PRIMARY KEY (publication_id, project_id)
);

CREATE TABLE publication_pathogens (
  publication_id UUID REFERENCES publications(id) ON DELETE CASCADE,
  pathogen_id UUID REFERENCES pathogens(id) ON DELETE CASCADE,
  PRIMARY KEY (publication_id, pathogen_id)
);

CREATE TABLE publication_hosts (
  publication_id UUID REFERENCES publications(id) ON DELETE CASCADE,
  host_id UUID REFERENCES host_plants(id) ON DELETE CASCADE,
  PRIMARY KEY (publication_id, host_id)
);

CREATE TABLE publication_methods (
  publication_id UUID REFERENCES publications(id) ON DELETE CASCADE,
  capability_id UUID REFERENCES capabilities(id) ON DELETE CASCADE,
  PRIMARY KEY (publication_id, capability_id)
);

-- Admin allowlist table
CREATE TABLE admin_allowlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  added_by UUID REFERENCES auth.users(id)
);

-- DOI cache table for Crossref API responses
CREATE TABLE doi_cache (
  doi TEXT PRIMARY KEY,
  metadata JSONB NOT NULL,
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_projects_theme ON projects(theme_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_people_role ON people(lab_role);
CREATE INDEX idx_people_alumni ON people(is_alumni);
CREATE INDEX idx_publications_year ON publications(year);
CREATE INDEX idx_publications_doi ON publications(doi);
CREATE INDEX idx_news_date ON news_items(published_date DESC);

-- Row Level Security (RLS) policies
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE pathogens ENABLE ROW LEVEL SECURITY;
ALTER TABLE host_plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_allowlist ENABLE ROW LEVEL SECURITY;

-- Public read access for all tables
CREATE POLICY "Public read access" ON themes FOR SELECT USING (true);
CREATE POLICY "Public read access" ON projects FOR SELECT USING (true);
CREATE POLICY "Public read access" ON people FOR SELECT USING (true);
CREATE POLICY "Public read access" ON publications FOR SELECT USING (true);
CREATE POLICY "Public read access" ON capabilities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON pathogens FOR SELECT USING (true);
CREATE POLICY "Public read access" ON host_plants FOR SELECT USING (true);
CREATE POLICY "Public read access" ON news_items FOR SELECT USING (true);

-- Admin write access (users in admin_allowlist)
CREATE POLICY "Admin full access" ON themes FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON projects FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON people FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON publications FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON capabilities FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON pathogens FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON host_plants FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin full access" ON news_items FOR ALL
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

CREATE POLICY "Admin read access" ON admin_allowlist FOR SELECT
USING (
  auth.email() IN (SELECT email FROM admin_allowlist)
);

-- Functions for updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_themes_updated_at BEFORE UPDATE ON themes
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_people_updated_at BEFORE UPDATE ON people
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_publications_updated_at BEFORE UPDATE ON publications
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_capabilities_updated_at BEFORE UPDATE ON capabilities
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_news_items_updated_at BEFORE UPDATE ON news_items
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- === 002: Extend lab roles ===
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'research_assistant';
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'lab_manager';
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'undergraduate';
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'visiting_scientist';

-- === 003: Add news images ===
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_url TEXT;
COMMENT ON COLUMN news_items.image_url IS 'Thumbnail or featured image URL for the news item';

-- === 004: Add capabilities images ===
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_url TEXT;
COMMENT ON COLUMN capabilities.image_url IS 'Image showing the technique, equipment, or method in action';

-- === 005: Create gallery ===
CREATE TABLE gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT DEFAULT 'general',
  taken_date DATE,
  photographer TEXT,
  tags TEXT[],
  display_order INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_gallery_category ON gallery_images(category);
CREATE INDEX idx_gallery_featured ON gallery_images(is_featured);
CREATE INDEX idx_gallery_date ON gallery_images(taken_date DESC NULLS LAST);
CREATE INDEX idx_gallery_order ON gallery_images(display_order);

ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view gallery images"
  ON gallery_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage gallery images"
  ON gallery_images FOR ALL
  USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
  );

-- === 006: People extra fields ===
ALTER TABLE people
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS professional_title TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS researchgate_url TEXT,
  ADD COLUMN IF NOT EXISTS googlescholar_url TEXT;

COMMENT ON COLUMN people.phone IS 'Contact phone number';
COMMENT ON COLUMN people.professional_title IS 'e.g. Plant Pathology and Entomology';
COMMENT ON COLUMN people.linkedin_url IS 'Full LinkedIn profile URL';
COMMENT ON COLUMN people.researchgate_url IS 'Full ResearchGate profile URL';
COMMENT ON COLUMN people.googlescholar_url IS 'Full Google Scholar profile URL';

-- === 007: Image display dimensions ===
ALTER TABLE people ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE people ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE gallery_images ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE gallery_images ADD COLUMN IF NOT EXISTS image_display_height INT;

-- === 008: Fix admin allowlist RLS ===
DROP POLICY IF EXISTS "Admin read access" ON admin_allowlist;

CREATE POLICY "Allow checking allowlist" ON admin_allowlist
  FOR SELECT
  USING (true);

-- === 009: Ensure capabilities image columns ===
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_height INT;

-- === 010: Site settings ===
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO site_settings (key, value) VALUES
  ('contact_email', 'liorgur@gri.org.il'),
  ('hero_title', 'Advancing Plant Health Through Science'),
  ('hero_description', 'Our lab focuses on understanding plant-pathogen interactions, developing rapid diagnostic tools, and creating sustainable disease management strategies.'),
  ('join_page_content', '## Why Join Our Lab?

Our lab offers a collaborative, interdisciplinary environment where researchers work on cutting-edge problems in plant pathology. We combine molecular biology, microbiology, and computational approaches to address real-world agricultural challenges.

We are committed to mentoring the next generation of plant pathologists and supporting career development through publications, conference presentations, and networking opportunities.

## Current Openings

### PhD Student Position

We are seeking a motivated PhD student to work on molecular diagnostics of soil-borne pathogens. The project involves developing multiplex PCR assays and metagenomic approaches for pathogen community analysis.

**Requirements:** MSc in Plant Pathology, Microbiology, Molecular Biology, or related field
**Start date:** Fall 2026

### Postdoctoral Researcher

Postdoctoral position available for research on biological control mechanisms. The successful candidate will investigate Trichoderma-plant-pathogen interactions using molecular and biochemical approaches.

**Requirements:** PhD in relevant field, experience with fungal genetics or biocontrol
**Start date:** Flexible

## How to Apply

Interested candidates should send a CV, cover letter describing research interests, and contact information for two references to the email above.

We welcome inquiries from prospective students and postdocs at any time. Even if no positions are currently advertised, feel free to reach out to discuss potential opportunities.')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access" ON site_settings FOR SELECT USING (true);

CREATE POLICY "Admin full access" ON site_settings FOR ALL
USING (auth.email() IN (SELECT email FROM admin_allowlist));

-- === 011: Join page structure ===
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('join_why', 'Our lab offers a collaborative, interdisciplinary environment where researchers work on cutting-edge problems in plant pathology. We combine molecular biology, microbiology, and computational approaches to address real-world agricultural challenges.

We are committed to mentoring the next generation of plant pathologists and supporting career development through publications, conference presentations, and networking opportunities.', NOW()),
  ('join_openings', '[{"title":"PhD Student Position","text":"We are seeking a motivated PhD student to work on molecular diagnostics of soil-borne pathogens. The project involves developing multiplex PCR assays and metagenomic approaches for pathogen community analysis.","requirements":"MSc in Plant Pathology, Microbiology, Molecular Biology, or related field","startDate":"Fall 2026"},{"title":"Postdoctoral Researcher","text":"Postdoctoral position available for research on biological control mechanisms. The successful candidate will investigate Trichoderma-plant-pathogen interactions using molecular and biochemical approaches.","requirements":"PhD in relevant field, experience with fungal genetics or biocontrol","startDate":"Flexible"}]', NOW()),
  ('join_before_apply', 'Interested candidates should send a CV, cover letter describing research interests, and contact information for two references.

We welcome inquiries from prospective students and postdocs at any time. Even if no positions are currently advertised, feel free to reach out to discuss potential opportunities.', NOW())
ON CONFLICT (key) DO NOTHING;

-- === 012: Announcement banner ===
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('announcement_enabled', 'false', NOW()),
  ('announcement_text', 'Welcome to our lab website.', NOW())
ON CONFLICT (key) DO NOTHING;

-- === 013: Admin activity log ===
CREATE TABLE admin_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL CHECK (action IN ('create', 'update', 'delete')),
  entity_type TEXT NOT NULL CHECK (entity_type IN (
    'theme', 'project', 'person', 'publication', 'capability',
    'news_item', 'gallery_image', 'site_setting'
  )),
  entity_id UUID,
  entity_label TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  user_email TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE admin_activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can insert activity log" ON admin_activity_log
  FOR INSERT WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist));

CREATE POLICY "Admins can read activity log" ON admin_activity_log
  FOR SELECT USING (auth.email() IN (SELECT email FROM admin_allowlist));

-- === 014: Navbar leaf separator ===
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('navbar_leaf_separator_enabled', 'true', NOW())
ON CONFLICT (key) DO NOTHING;

-- === 043: Site logo and browser icon ===
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('site_logo_url', '/lab-logo.png', NOW()),
  ('site_icon_url', '/favicon.ico', NOW())
ON CONFLICT (key) DO NOTHING;

-- === 015: Join openings enabled ===
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('join_openings_enabled', 'true', NOW())
ON CONFLICT (key) DO NOTHING;

-- === 017: Capabilities detail page ===
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS intro_text TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_heading TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_text TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_button_label TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_button_url TEXT;

-- === 018: Projects detail page ===
ALTER TABLE projects ADD COLUMN IF NOT EXISTS intro_text TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_heading TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_text TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_button_label TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_button_url TEXT;

-- === 019: Project page features (findings, external links) ===
ALTER TABLE projects ADD COLUMN IF NOT EXISTS findings TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS external_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS grant_url TEXT;

-- === 020: Projects and capabilities visibility toggle ===
ALTER TABLE projects ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;

-- === 024: Capabilities display order ===
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
