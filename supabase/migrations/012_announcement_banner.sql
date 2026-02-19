-- Add announcement banner settings
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('announcement_enabled', 'false', NOW()),
  ('announcement_text', 'Welcome to our lab website.', NOW())
ON CONFLICT (key) DO NOTHING;
