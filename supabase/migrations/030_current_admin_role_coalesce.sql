-- Make current_admin_role() resilient: if row exists but role is NULL, treat as admin (so admin/assistant can edit projects)
-- Only run when admin_allowlist exists so migration does not fail when tables are not created yet.
DO $$
BEGIN
  -- Ensure admin_role type exists (in case 027/029 did not run or no-oped)
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'admin_role'
  ) THEN
    CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
  END IF;

  -- Create/replace function only when admin_allowlist exists (avoids 42P01)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_allowlist') THEN
    EXECUTE '
      CREATE OR REPLACE FUNCTION public.current_admin_role()
      RETURNS admin_role
      LANGUAGE sql
      STABLE
      SECURITY DEFINER
      SET search_path = public
      AS $body$
        SELECT COALESCE(role, ''admin''::admin_role) FROM admin_allowlist WHERE email = auth.email() LIMIT 1;
      $body$';
  END IF;
END $$;
