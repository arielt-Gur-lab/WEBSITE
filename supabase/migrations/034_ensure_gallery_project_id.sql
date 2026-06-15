-- v1.12 — Ensure gallery_images.project_id exists (run if 026 no-oped or schema cache reports column missing)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'gallery_images') THEN
    RETURN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'gallery_images' AND column_name = 'project_id'
  ) THEN
    ALTER TABLE gallery_images
      ADD COLUMN project_id UUID REFERENCES projects(id) ON DELETE SET NULL;
    CREATE INDEX IF NOT EXISTS idx_gallery_project_id ON gallery_images(project_id);
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
