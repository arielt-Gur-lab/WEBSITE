-- Make current_admin_role() resilient: if row exists but role is NULL, treat as admin (so admin/assistant can edit projects)
CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(role, 'admin'::admin_role) FROM admin_allowlist WHERE email = auth.email() LIMIT 1;
$$;
