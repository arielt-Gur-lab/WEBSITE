-- Ensure admin_allowlist.role exists (run if 029 no-oped or schema cache reports column missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_allowlist') THEN
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'admin_role'
  ) THEN
    CREATE TYPE admin_role AS ENUM ('admin', 'assistant_admin', 'lab_partner');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist' AND column_name = 'role'
  ) THEN
    ALTER TABLE admin_allowlist
      ADD COLUMN role admin_role NOT NULL DEFAULT 'admin';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'admin_allowlist' AND column_name = 'role') THEN
    UPDATE admin_allowlist SET role = 'admin' WHERE role IS NULL;
  END IF;
END $$;

-- Tell PostgREST to reload schema cache so it sees the new column
NOTIFY pgrst, 'reload schema';
