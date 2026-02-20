-- Projects detail page: intro_text, content, CTA (mirror capabilities)
ALTER TABLE projects ADD COLUMN IF NOT EXISTS intro_text TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_heading TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_text TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_button_label TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_button_url TEXT;
