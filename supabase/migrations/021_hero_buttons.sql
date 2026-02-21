-- Hero button labels and links (editable via admin)
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('hero_button_1_label', 'Our Research', NOW()),
  ('hero_button_1_href', '/research', NOW()),
  ('hero_button_2_label', 'Publications', NOW()),
  ('hero_button_2_href', '/publications', NOW())
ON CONFLICT (key) DO NOTHING;
