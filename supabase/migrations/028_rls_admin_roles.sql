-- RLS policies by admin role (admin, assistant_admin, lab_partner)
-- Functions in public schema (auth schema is not writable in Supabase migrations)
-- Helper: current user's admin role (null if not in allowlist)
CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM admin_allowlist WHERE email = auth.email() LIMIT 1;
$$;

-- Helper: whether current user can write site_settings (admin only)
CREATE OR REPLACE FUNCTION public.can_manage_site_settings()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() = 'admin';
$$;

-- Helper: whether current user can manage allowlist (admin only)
CREATE OR REPLACE FUNCTION public.can_manage_users()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() = 'admin';
$$;

-- Helper: whether current user can insert projects (admin or assistant_admin)
CREATE OR REPLACE FUNCTION public.can_create_projects()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() IN ('admin', 'assistant_admin');
$$;

-- Helper: whether current user can update/delete a given project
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

-- Helper: whether current user can write global entities (themes, people, publications, capabilities) - admin or assistant only
CREATE OR REPLACE FUNCTION public.can_write_global_entities()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() IN ('admin', 'assistant_admin');
$$;

-- Helper: whether current user can insert/update/delete a gallery image (project_id can be null)
CREATE OR REPLACE FUNCTION public.can_edit_gallery_image(img_project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN public.current_admin_role() IN ('admin', 'assistant_admin') THEN true
    WHEN public.current_admin_role() = 'lab_partner' THEN
      (img_project_id IS NULL OR EXISTS (
        SELECT 1 FROM admin_project_access a
        JOIN admin_allowlist b ON a.admin_allowlist_id = b.id
        WHERE b.email = auth.email() AND a.project_id = img_project_id
      ))
    ELSE false
  END;
$$;

-- Helper: whether current user can edit a news item (by linked_project_id)
CREATE OR REPLACE FUNCTION public.can_edit_news_item(linked_proj_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN public.current_admin_role() IN ('admin', 'assistant_admin') THEN true
    WHEN public.current_admin_role() = 'lab_partner' THEN
      (linked_proj_id IS NULL OR EXISTS (
        SELECT 1 FROM admin_project_access a
        JOIN admin_allowlist b ON a.admin_allowlist_id = b.id
        WHERE b.email = auth.email() AND a.project_id = linked_proj_id
      ))
    ELSE false
  END;
$$;

-- ========== admin_allowlist ==========
-- INSERT/UPDATE/DELETE only for admin
CREATE POLICY "Only admin can insert allowlist" ON admin_allowlist
  FOR INSERT WITH CHECK (public.can_manage_users());
CREATE POLICY "Only admin can update allowlist" ON admin_allowlist
  FOR UPDATE USING (public.can_manage_users());
CREATE POLICY "Only admin can delete allowlist" ON admin_allowlist
  FOR DELETE USING (public.can_manage_users());

-- ========== admin_project_access ==========
ALTER TABLE admin_project_access ENABLE ROW LEVEL SECURITY;
-- SELECT: admin and assistant see all; lab_partner sees only own rows
CREATE POLICY "Read project access by role" ON admin_project_access
  FOR SELECT USING (
    public.current_admin_role() IN ('admin', 'assistant_admin')
    OR (
      public.current_admin_role() = 'lab_partner'
      AND admin_allowlist_id = (SELECT id FROM admin_allowlist WHERE email = auth.email() LIMIT 1)
    )
  );
-- INSERT/UPDATE/DELETE only admin
CREATE POLICY "Only admin can insert project access" ON admin_project_access
  FOR INSERT WITH CHECK (public.can_manage_users());
CREATE POLICY "Only admin can update project access" ON admin_project_access
  FOR UPDATE USING (public.can_manage_users());
CREATE POLICY "Only admin can delete project access" ON admin_project_access
  FOR DELETE USING (public.can_manage_users());

-- ========== site_settings ==========
DROP POLICY IF EXISTS "Admin full access" ON site_settings;
CREATE POLICY "Admin can insert site settings" ON site_settings
  FOR INSERT WITH CHECK (public.can_manage_site_settings());
CREATE POLICY "Admin can update site settings" ON site_settings
  FOR UPDATE USING (public.can_manage_site_settings()) WITH CHECK (public.can_manage_site_settings());
CREATE POLICY "Admin can delete site settings" ON site_settings
  FOR DELETE USING (public.can_manage_site_settings());
-- SELECT remains "Public read access" from 010

-- ========== projects ==========
DROP POLICY IF EXISTS "Admin full access" ON projects;
-- INSERT: admin or assistant_admin only
CREATE POLICY "Admin or assistant can insert projects" ON projects
  FOR INSERT WITH CHECK (public.can_create_projects());
-- UPDATE/DELETE: admin, assistant, or lab_partner with access
CREATE POLICY "Admin or assistant or lab partner with access can update projects" ON projects
  FOR UPDATE USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_project(id))
  );
CREATE POLICY "Admin or assistant or lab partner with access can delete projects" ON projects
  FOR DELETE USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_project(id))
  );

-- ========== gallery_images ==========
DROP POLICY IF EXISTS "Admins can manage gallery images" ON gallery_images;
CREATE POLICY "Admin or assistant can manage gallery images" ON gallery_images
  FOR ALL USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_gallery_image(project_id))
  )
  WITH CHECK (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_gallery_image(project_id))
  );

-- ========== news_items ==========
DROP POLICY IF EXISTS "Admin full access" ON news_items;
CREATE POLICY "Admin or assistant or lab partner can manage news" ON news_items
  FOR ALL USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_news_item(linked_project_id))
  )
  WITH CHECK (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_news_item(linked_project_id))
  );

-- ========== themes, people, publications, capabilities ==========
-- Write only for admin or assistant_admin (lab_partner read-only via existing public SELECT)
DROP POLICY IF EXISTS "Admin full access" ON themes;
CREATE POLICY "Admin or assistant can manage themes" ON themes
  FOR ALL USING (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities())
  WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities());

DROP POLICY IF EXISTS "Admin full access" ON people;
CREATE POLICY "Admin or assistant can manage people" ON people
  FOR ALL USING (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities())
  WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities());

DROP POLICY IF EXISTS "Admin full access" ON publications;
CREATE POLICY "Admin or assistant can manage publications" ON publications
  FOR ALL USING (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities())
  WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities());

DROP POLICY IF EXISTS "Admin full access" ON capabilities;
CREATE POLICY "Admin or assistant can manage capabilities" ON capabilities
  FOR ALL USING (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities())
  WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist) AND public.can_write_global_entities());

-- ========== project_themes (project–theme links) ==========
DROP POLICY IF EXISTS "Admin full access" ON project_themes;
CREATE POLICY "Admin or assistant or lab partner with access can manage project_themes" ON project_themes
  FOR ALL USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_project(project_id))
  )
  WITH CHECK (
    auth.email() IN (SELECT email FROM admin_allowlist)
    AND (public.current_admin_role() IN ('admin', 'assistant_admin') OR public.can_edit_project(project_id))
  );
