-- Add structured Join Us page settings
INSERT INTO site_settings (key, value, updated_at) VALUES
  ('join_why', 'Our lab offers a collaborative, interdisciplinary environment where researchers work on cutting-edge problems in plant pathology. We combine molecular biology, microbiology, and computational approaches to address real-world agricultural challenges.

We are committed to mentoring the next generation of plant pathologists and supporting career development through publications, conference presentations, and networking opportunities.', NOW()),
  ('join_openings', '[{"title":"PhD Student Position","text":"We are seeking a motivated PhD student to work on molecular diagnostics of soil-borne pathogens. The project involves developing multiplex PCR assays and metagenomic approaches for pathogen community analysis.","requirements":"MSc in Plant Pathology, Microbiology, Molecular Biology, or related field","startDate":"Fall 2026"},{"title":"Postdoctoral Researcher","text":"Postdoctoral position available for research on biological control mechanisms. The successful candidate will investigate Trichoderma-plant-pathogen interactions using molecular and biochemical approaches.","requirements":"PhD in relevant field, experience with fungal genetics or biocontrol","startDate":"Flexible"}]', NOW()),
  ('join_before_apply', 'Interested candidates should send a CV, cover letter describing research interests, and contact information for two references.

We welcome inquiries from prospective students and postdocs at any time. Even if no positions are currently advertised, feel free to reach out to discuss potential opportunities.', NOW())
ON CONFLICT (key) DO NOTHING;
