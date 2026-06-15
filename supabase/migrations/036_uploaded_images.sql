-- v1.12 — Index of uploaded images for admin "Choose Image" picker
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'uploaded_images'
  ) THEN
    CREATE TABLE uploaded_images (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      path TEXT NOT NULL UNIQUE,
      url TEXT NOT NULL,
      file_name TEXT,
      content_type TEXT,
      size_bytes BIGINT,
      uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_uploaded_images_created_at ON uploaded_images(created_at DESC);
  END IF;
END $$;

ALTER TABLE uploaded_images ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'admin_allowlist'
  ) THEN
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'uploaded_images'
      AND policyname = 'Admins can read uploaded images'
  ) THEN
    CREATE POLICY "Admins can read uploaded images" ON uploaded_images
      FOR SELECT USING (auth.email() IN (SELECT email FROM admin_allowlist));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'uploaded_images'
      AND policyname = 'Admins can insert uploaded images'
  ) THEN
    CREATE POLICY "Admins can insert uploaded images" ON uploaded_images
      FOR INSERT WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'uploaded_images'
      AND policyname = 'Admins can delete uploaded images'
  ) THEN
    CREATE POLICY "Admins can delete uploaded images" ON uploaded_images
      FOR DELETE USING (auth.email() IN (SELECT email FROM admin_allowlist));
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
