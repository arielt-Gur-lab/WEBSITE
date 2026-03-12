-- Ensure admin_allowlist has role column and no NULLs (idempotent fix for admin/assistant edit)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_allowlist') THEN
    RETURN;
  END IF;

  -- Enum for admin role (in public schema) if missing
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'admin_role'
  ) THEN
    CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
  END IF;

  -- Add role column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist' AND column_name = 'role'
  ) THEN
    ALTER TABLE admin_allowlist
      ADD COLUMN role admin_role NOT NULL DEFAULT 'admin';
  END IF;
END $$;

-- Fix any NULL roles (in case column was added nullable elsewhere)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'admin_allowlist' AND column_name = 'role') THEN
    RETURN;
  END IF;
  UPDATE admin_allowlist SET role = 'admin' WHERE role IS NULL;
END $$;
