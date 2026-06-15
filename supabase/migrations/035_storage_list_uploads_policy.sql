-- v1.12 — Ensure admins can list objects in uploads bucket (storage.list API)
-- Complements 033; needed when SUPABASE_SERVICE_ROLE_KEY is not set on the server.

DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'Authenticated list uploads'
  ) THEN
    CREATE POLICY "Authenticated list uploads"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'uploads');
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN OTHERS THEN
    RAISE NOTICE '035 skipped: %', SQLERRM;
END;
$migration$;

NOTIFY pgrst, 'reload schema';
