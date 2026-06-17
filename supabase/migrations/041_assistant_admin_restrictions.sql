-- Assistant admin: deletion approval queue, publications admin-only, allowlist email case fix

-- Ensure admin_role enum exists (normally from 027/028)
DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'admin_role'
  ) THEN
    CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
  END IF;
END;
$migration$;

-- Case-insensitive admin role lookup (fixes RLS when allowlist email casing differs from auth)
CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(role, 'admin'::admin_role)
  FROM admin_allowlist
  WHERE lower(email) = lower(auth.email())
  LIMIT 1;
$$;

-- Required by allowlist + deletion-request policies (normally from 028)
CREATE OR REPLACE FUNCTION public.can_manage_users()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() = 'admin';
$$;

-- Publications: admin only (assistant_admin excluded)
CREATE OR REPLACE FUNCTION public.can_manage_publications()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() = 'admin';
$$;

DROP POLICY IF EXISTS "Admin or assistant can manage publications" ON publications;
CREATE POLICY "Admin can manage publications" ON publications
  FOR ALL
  USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND public.can_manage_publications()
  )
  WITH CHECK (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND public.can_manage_publications()
  );

-- Ensure allowlist UPDATE has WITH CHECK (some setups only had USING)
DROP POLICY IF EXISTS "Only admin can update allowlist" ON admin_allowlist;
CREATE POLICY "Only admin can update allowlist" ON admin_allowlist
  FOR UPDATE
  USING (public.can_manage_users())
  WITH CHECK (public.can_manage_users());

-- Deletion requests: assistant_admin submits, admin approves
CREATE TABLE IF NOT EXISTS admin_deletion_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  entity_label TEXT NOT NULL,
  requested_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requested_by_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_deletion_requests_pending_entity
  ON admin_deletion_requests (entity_type, entity_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_admin_deletion_requests_status
  ON admin_deletion_requests (status, created_at DESC);

ALTER TABLE admin_deletion_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins read all deletion requests" ON admin_deletion_requests;
DROP POLICY IF EXISTS "Assistants read own deletion requests" ON admin_deletion_requests;
DROP POLICY IF EXISTS "Assistants insert deletion requests" ON admin_deletion_requests;
DROP POLICY IF EXISTS "Admins update deletion requests" ON admin_deletion_requests;

CREATE POLICY "Admins read all deletion requests" ON admin_deletion_requests
  FOR SELECT USING (public.can_manage_users());

CREATE POLICY "Assistants read own deletion requests" ON admin_deletion_requests
  FOR SELECT USING (
    public.current_admin_role() = 'assistant_admin'
    AND requested_by = auth.uid()
  );

CREATE POLICY "Assistants insert deletion requests" ON admin_deletion_requests
  FOR INSERT WITH CHECK (
    public.current_admin_role() = 'assistant_admin'
    AND requested_by = auth.uid()
    AND status = 'pending'
  );

CREATE POLICY "Admins update deletion requests" ON admin_deletion_requests
  FOR UPDATE
  USING (public.can_manage_users())
  WITH CHECK (public.can_manage_users());

NOTIFY pgrst, 'reload schema';
