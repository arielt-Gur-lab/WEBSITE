-- Optional person details: phone, professional title, LinkedIn, ResearchGate, Google Scholar
ALTER TABLE people
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS professional_title TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS researchgate_url TEXT,
  ADD COLUMN IF NOT EXISTS googlescholar_url TEXT;

COMMENT ON COLUMN people.phone IS 'Contact phone number';
COMMENT ON COLUMN people.professional_title IS 'e.g. Plant Pathology and Entomology';
COMMENT ON COLUMN people.linkedin_url IS 'Full LinkedIn profile URL';
COMMENT ON COLUMN people.researchgate_url IS 'Full ResearchGate profile URL';
COMMENT ON COLUMN people.googlescholar_url IS 'Full Google Scholar profile URL';
