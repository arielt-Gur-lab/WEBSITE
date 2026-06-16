-- Allow external person profiles that do not appear on the lab roster,
-- and optionally link them to an existing university organization.

ALTER TABLE people
  ADD COLUMN IF NOT EXISTS affiliation_id UUID REFERENCES people(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_people_affiliation_id ON people(affiliation_id);

ALTER TABLE people DROP CONSTRAINT IF EXISTS people_affiliation_person_check;
ALTER TABLE people ADD CONSTRAINT people_affiliation_person_check CHECK (
  affiliation_id IS NULL OR entity_type = 'person'
);

ALTER TABLE people DROP CONSTRAINT IF EXISTS people_profile_fields_check;
ALTER TABLE people ADD CONSTRAINT people_profile_fields_check CHECK (
  (
    entity_type = 'person'
    AND first_name IS NOT NULL
    AND last_name IS NOT NULL
    AND lab_role IS NOT NULL
    AND joined_year IS NOT NULL
  )
  OR (
    entity_type = 'person'
    AND first_name IS NOT NULL
    AND last_name IS NOT NULL
    AND lab_role IS NULL
    AND joined_year IS NULL
  )
  OR (
    entity_type = 'organization'
    AND display_name IS NOT NULL
    AND btrim(display_name) <> ''
    AND affiliation_id IS NULL
  )
);
