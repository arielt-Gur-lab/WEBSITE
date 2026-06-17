-- v1.2.1.2 — Display names and categories for uploaded images

ALTER TABLE uploaded_images
  ADD COLUMN IF NOT EXISTS display_name TEXT,
  ADD COLUMN IF NOT EXISTS category TEXT;

CREATE INDEX IF NOT EXISTS idx_uploaded_images_category
  ON uploaded_images (category);

CREATE INDEX IF NOT EXISTS idx_uploaded_images_display_name
  ON uploaded_images (display_name);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'uploaded_images'
      AND policyname = 'Admins can update uploaded images'
  ) THEN
    CREATE POLICY "Admins can update uploaded images" ON uploaded_images
      FOR UPDATE
      USING (auth.email() IN (SELECT email FROM admin_allowlist))
      WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist));
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
-- v1.2.1.2 — Display names and categories for uploaded images

ALTER TABLE uploaded_images
  ADD COLUMN IF NOT EXISTS display_name TEXT,
  ADD COLUMN IF NOT EXISTS category TEXT;

CREATE INDEX IF NOT EXISTS idx_uploaded_images_category
  ON uploaded_images (category);

CREATE INDEX IF NOT EXISTS idx_uploaded_images_display_name
  ON uploaded_images (display_name);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'uploaded_images'
      AND policyname = 'Admins can update uploaded images'
  ) THEN
    CREATE POLICY "Admins can update uploaded images" ON uploaded_images
      FOR UPDATE
      USING (auth.email() IN (SELECT email FROM admin_allowlist))
      WITH CHECK (auth.email() IN (SELECT email FROM admin_allowlist));
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
