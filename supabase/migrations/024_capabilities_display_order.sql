-- Add display_order to capabilities for custom ordering on public page
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
COMMENT ON COLUMN capabilities.display_order IS 'Lower values appear first on the capabilities page';
