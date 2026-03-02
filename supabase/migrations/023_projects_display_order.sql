-- Add display_order to projects for custom ordering on public page
ALTER TABLE projects ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
COMMENT ON COLUMN projects.display_order IS 'Lower values appear first on the projects page';
