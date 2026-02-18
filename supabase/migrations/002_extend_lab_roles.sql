-- Add more role options to lab_role enum
-- PostgreSQL doesn't allow direct enum modification, so we need to use ALTER TYPE

ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'research_assistant';
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'lab_manager';
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'undergraduate';
ALTER TYPE lab_role ADD VALUE IF NOT EXISTS 'visiting_scientist';
