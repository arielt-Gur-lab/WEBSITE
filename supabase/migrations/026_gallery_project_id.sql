-- Add project_id to gallery_images for linking images to projects
ALTER TABLE gallery_images
  ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_gallery_project_id ON gallery_images(project_id);
