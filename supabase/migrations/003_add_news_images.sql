-- Add image_url column to news_items table
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_url TEXT;

COMMENT ON COLUMN news_items.image_url IS 'Thumbnail or featured image URL for the news item';
