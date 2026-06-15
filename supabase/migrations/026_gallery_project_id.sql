-- v1.12 — Add project_id to gallery_images for linking images to projects
-- Safe when run in order: only alters if gallery_images and projects exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'gallery_images')
     AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    ALTER TABLE gallery_images
      ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE SET NULL;
    CREATE INDEX IF NOT EXISTS idx_gallery_project_id ON gallery_images(project_id);
  END IF;
END $$;

-- Tell PostgREST to reload schema cache so it sees project_id
NOTIFY pgrst, 'reload schema';
