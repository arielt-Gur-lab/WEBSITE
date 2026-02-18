-- Ensure capabilities has image columns (safety net if 004/007 were skipped or failed)
-- Run this if you get "Could not find the 'image_url' column of 'capabilities' in the schema cache"

ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_height INT;
