-- Fix admin_allowlist RLS: allow public read so login/middleware can check allowlist
-- The original "Admin read access" policy required auth, creating a chicken-and-egg:
-- unauthenticated users couldn't read the allowlist to verify if they're allowed to login.

DROP POLICY IF EXISTS "Admin read access" ON admin_allowlist;

CREATE POLICY "Allow checking allowlist" ON admin_allowlist
  FOR SELECT
  USING (true);
