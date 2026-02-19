-- Site settings for editable content (contact email, hero text, join page, etc.)
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert defaults
INSERT INTO site_settings (key, value) VALUES
  ('contact_email', 'liorgur@gri.org.il'),
  ('hero_title', 'Advancing Plant Health Through Science'),
  ('hero_description', 'Our lab focuses on understanding plant-pathogen interactions, developing rapid diagnostic tools, and creating sustainable disease management strategies.'),
  ('join_page_content', '## Why Join Our Lab?

Our lab offers a collaborative, interdisciplinary environment where researchers work on cutting-edge problems in plant pathology. We combine molecular biology, microbiology, and computational approaches to address real-world agricultural challenges.

We are committed to mentoring the next generation of plant pathologists and supporting career development through publications, conference presentations, and networking opportunities.

## Current Openings

### PhD Student Position

We are seeking a motivated PhD student to work on molecular diagnostics of soil-borne pathogens. The project involves developing multiplex PCR assays and metagenomic approaches for pathogen community analysis.

**Requirements:** MSc in Plant Pathology, Microbiology, Molecular Biology, or related field
**Start date:** Fall 2026

### Postdoctoral Researcher

Postdoctoral position available for research on biological control mechanisms. The successful candidate will investigate Trichoderma-plant-pathogen interactions using molecular and biochemical approaches.

**Requirements:** PhD in relevant field, experience with fungal genetics or biocontrol
**Start date:** Flexible

## How to Apply

Interested candidates should send a CV, cover letter describing research interests, and contact information for two references to the email above.

We welcome inquiries from prospective students and postdocs at any time. Even if no positions are currently advertised, feel free to reach out to discuss potential opportunities.')
ON CONFLICT (key) DO NOTHING;

-- RLS: public read, admin write
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access" ON site_settings FOR SELECT USING (true);

CREATE POLICY "Admin full access" ON site_settings FOR ALL
USING (auth.email() IN (SELECT email FROM admin_allowlist));
