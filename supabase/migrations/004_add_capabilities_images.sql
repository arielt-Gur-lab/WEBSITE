-- Add image_url column to capabilities table
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_url TEXT;

COMMENT ON COLUMN capabilities.image_url IS 'Image showing the technique, equipment, or method in action';
