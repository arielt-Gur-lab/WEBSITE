-- Editable site logo and browser icon
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('site_logo_url', '/lab-logo.png', NOW()),
  ('site_icon_url', '/favicon.ico', NOW())
ON CONFLICT (key) DO NOTHING;
