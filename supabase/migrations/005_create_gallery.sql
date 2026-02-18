-- Create gallery_images table for lab photos
CREATE TABLE gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT DEFAULT 'general', -- 'lab_events', 'field_work', 'team_photos', 'equipment', 'general'
  taken_date DATE,
  photographer TEXT,
  tags TEXT[],
  display_order INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Indexes for performance
CREATE INDEX idx_gallery_category ON gallery_images(category);
CREATE INDEX idx_gallery_featured ON gallery_images(is_featured);
CREATE INDEX idx_gallery_date ON gallery_images(taken_date DESC NULLS LAST);
CREATE INDEX idx_gallery_order ON gallery_images(display_order);

-- RLS Policies
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view gallery images"
  ON gallery_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage gallery images"
  ON gallery_images FOR ALL
  USING (
    auth.email() IN (SELECT email FROM admin_allowlist)
  );
