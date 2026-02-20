-- Header intro (below title)
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS intro_text TEXT;

-- Main article body (Markdown: text, images, tables)
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS content TEXT;

-- CTA section (bottom)
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_heading TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_text TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_button_label TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS cta_button_url TEXT;
