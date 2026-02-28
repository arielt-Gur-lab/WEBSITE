INSERT INTO site_settings (key, value, updated_at) VALUES
  ('home_recent_publications_count', '5', NOW())
ON CONFLICT (key) DO NOTHING;
