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
