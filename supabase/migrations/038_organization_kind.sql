-- Distinguish universities from other organizations for public URL paths (/uni vs /org)

DO $migration$
BEGIN
  CREATE TYPE organization_kind AS ENUM ('university', 'institution');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$migration$;

ALTER TABLE people
  ADD COLUMN IF NOT EXISTS organization_kind organization_kind;

UPDATE people
SET organization_kind = 'institution'
WHERE entity_type = 'organization' AND organization_kind IS NULL;
