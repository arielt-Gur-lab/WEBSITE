-- Optional display dimensions for images (width/height in px). Leave NULL to use natural size.

ALTER TABLE people ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE people ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE capabilities ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_display_height INT;

ALTER TABLE gallery_images ADD COLUMN IF NOT EXISTS image_display_width INT;
ALTER TABLE gallery_images ADD COLUMN IF NOT EXISTS image_display_height INT;
