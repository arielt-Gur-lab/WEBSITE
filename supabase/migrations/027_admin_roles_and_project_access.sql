-- Admin roles: add role to allowlist and create project access for lab partners

-- Enum for admin role
DO $$ BEGIN
  CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Add role column to admin_allowlist (default admin for existing rows)
ALTER TABLE admin_allowlist
  ADD COLUMN IF NOT EXISTS role admin_role NOT NULL DEFAULT 'admin';

-- Table: which projects a lab_partner can edit
CREATE TABLE IF NOT EXISTS admin_project_access (
  admin_allowlist_id UUID NOT NULL REFERENCES admin_allowlist(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  PRIMARY KEY (admin_allowlist_id, project_id)
);

CREATE INDEX IF NOT EXISTS idx_admin_project_access_allowlist
  ON admin_project_access(admin_allowlist_id);
CREATE INDEX IF NOT EXISTS idx_admin_project_access_project
  ON admin_project_access(project_id);
