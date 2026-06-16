-- Expand people into person/organization profiles and add relationship metadata on project_people

DO $migration$
BEGIN
  CREATE TYPE profile_entity_type AS ENUM ('person', 'organization');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$migration$;

DO $migration$
BEGIN
  CREATE TYPE relationship_role AS ENUM (
    'collaborator',
    'acknowledged',
    'company_university',
    'other_researcher'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$migration$;

-- Profile fields on people
ALTER TABLE people
  ADD COLUMN IF NOT EXISTS entity_type profile_entity_type NOT NULL DEFAULT 'person',
  ADD COLUMN IF NOT EXISTS display_name TEXT;

ALTER TABLE people ALTER COLUMN first_name DROP NOT NULL;
ALTER TABLE people ALTER COLUMN last_name DROP NOT NULL;
ALTER TABLE people ALTER COLUMN lab_role DROP NOT NULL;
ALTER TABLE people ALTER COLUMN joined_year DROP NOT NULL;

ALTER TABLE people DROP CONSTRAINT IF EXISTS people_profile_fields_check;
ALTER TABLE people ADD CONSTRAINT people_profile_fields_check CHECK (
  (
    entity_type = 'person'
    AND first_name IS NOT NULL
    AND last_name IS NOT NULL
    AND lab_role IS NOT NULL
    AND joined_year IS NOT NULL
  )
  OR (
    entity_type = 'organization'
    AND display_name IS NOT NULL
    AND btrim(display_name) <> ''
  )
);

CREATE INDEX IF NOT EXISTS idx_people_entity_type ON people(entity_type);

-- Relationship metadata on project_people
ALTER TABLE project_people
  ADD COLUMN IF NOT EXISTS relationship_role relationship_role NOT NULL DEFAULT 'collaborator',
  ADD COLUMN IF NOT EXISTS relationship_title TEXT,
  ADD COLUMN IF NOT EXISTS relationship_note TEXT,
  ADD COLUMN IF NOT EXISTS display_order INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_project_people_project_role
  ON project_people(project_id, relationship_role);

CREATE INDEX IF NOT EXISTS idx_project_people_project_order
  ON project_people(project_id, display_order);

-- Ensure admin-role helpers exist (normally from 027/028) before project_people RLS
DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'admin_role'
  ) THEN
    CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist' AND column_name = 'role'
  ) THEN
    ALTER TABLE admin_allowlist
      ADD COLUMN role admin_role NOT NULL DEFAULT 'admin';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'projects'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'admin_project_access'
  ) THEN
    CREATE TABLE admin_project_access (
      admin_allowlist_id UUID NOT NULL REFERENCES admin_allowlist(id) ON DELETE CASCADE,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      PRIMARY KEY (admin_allowlist_id, project_id)
    );
  END IF;
END;
$migration$;

CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM admin_allowlist WHERE email = auth.email() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.can_edit_project(project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN public.current_admin_role() IN ('admin', 'assistant_admin') THEN true
    WHEN public.current_admin_role() = 'lab_partner' AND EXISTS (
      SELECT 1 FROM admin_project_access a
      JOIN admin_allowlist b ON a.admin_allowlist_id = b.id
      WHERE b.email = auth.email() AND a.project_id = can_edit_project.project_id
    ) THEN true
    ELSE false
  END;
$$;

-- RLS for project_people (aligned with project_themes)
ALTER TABLE project_people ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access" ON project_people;
CREATE POLICY "Public read access" ON project_people
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin or assistant or lab partner with access can manage project_people" ON project_people;
CREATE POLICY "Admin or assistant or lab partner with access can manage project_people" ON project_people
  FOR ALL USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (
      public.current_admin_role() IN ('admin', 'assistant_admin')
      OR public.can_edit_project(project_id)
    )
  )
  WITH CHECK (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (
      public.current_admin_role() IN ('admin', 'assistant_admin')
      OR public.can_edit_project(project_id)
    )
  );
