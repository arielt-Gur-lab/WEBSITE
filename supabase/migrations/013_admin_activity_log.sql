-- Admin activity log: audit trail for all admin actions
CREATE TABLE admin_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL CHECK (action IN ('create', 'update', 'delete')),
  entity_type TEXT NOT NULL CHECK (entity_type IN (
    'theme', 'project', 'person', 'publication', 'capability',
    'news_item', 'gallery_image', 'site_setting'
  )),
  entity_id UUID,
  entity_label TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  user_email TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS: admins only (read and insert)
ALTER TABLE admin_activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can insert activity log" ON admin_activity_log
  FOR INSERT WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist));

CREATE POLICY "Admins can read activity log" ON admin_activity_log
  FOR SELECT USING (auth.email() IN (SELECT email FROM admin_allowlist));
