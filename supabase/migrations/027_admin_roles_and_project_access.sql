-- Admin roles: add role to allowlist and create project access for lab partners
-- Safe when run in order: only runs if admin_allowlist and projects exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_allowlist')
     OR NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    RETURN;
  END IF;

  -- Enum for admin role (in public schema)
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'admin_role'
  ) THEN
    CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
  END IF;

  -- Add role column to admin_allowlist (default admin for existing rows)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist' AND column_name = 'role'
  ) THEN
    ALTER TABLE admin_allowlist
      ADD COLUMN role admin_role NOT NULL DEFAULT 'admin';
  END IF;
END $$;

-- Table: which projects a lab_partner can edit (only if admin_allowlist and projects exist)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_allowlist')
     OR NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    RETURN;
  END IF;

  CREATE TABLE IF NOT EXISTS admin_project_access (
    admin_allowlist_id UUID NOT NULL REFERENCES admin_allowlist(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    PRIMARY KEY (admin_allowlist_id, project_id)
  );

  CREATE INDEX IF NOT EXISTS idx_admin_project_access_allowlist
    ON admin_project_access(admin_allowlist_id);
  CREATE INDEX IF NOT EXISTS idx_admin_project_access_project
    ON admin_project_access(project_id);
END $$;
