-- Add hidden column to projects and capabilities for admin visibility toggle
ALTER TABLE projects ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;

COMMENT ON COLUMN projects.hidden IS 'When true, project is hidden from public pages but visible in admin';
COMMENT ON COLUMN capabilities.hidden IS 'When true, capability is hidden from public pages but visible in admin';
