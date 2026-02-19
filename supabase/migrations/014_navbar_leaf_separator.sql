-- Navbar leaf separator toggle (enabled by default)
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('navbar_leaf_separator_enabled', 'true', NOW())
ON CONFLICT (key) DO NOTHING;
