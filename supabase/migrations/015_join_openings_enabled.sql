-- Allow admin to disable Current Openings section on Join page
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('join_openings_enabled', 'true', NOW())
ON CONFLICT (key) DO NOTHING;
