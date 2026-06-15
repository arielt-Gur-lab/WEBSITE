-- v1.12 — OPTIONAL: auto-reload PostgREST schema after DDL.
-- Event triggers require elevated privileges and usually fail on Supabase hosted SQL Editor.
-- If skipped, run manually after each migration: NOTIFY pgrst, 'reload schema';
DO $migration$
BEGIN
  CREATE OR REPLACE FUNCTION public.pgrst_watch() RETURNS event_trigger
    LANGUAGE plpgsql AS $func$
  BEGIN
    NOTIFY pgrst, 'reload schema';
  END;
  $func$;

  DROP EVENT TRIGGER IF EXISTS pgrst_watch;
  CREATE EVENT TRIGGER pgrst_watch
    ON ddl_command_end
    EXECUTE FUNCTION public.pgrst_watch();

  RAISE NOTICE 'pgrst_watch event trigger created';
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE '032 skipped: insufficient privileges for event trigger (normal on Supabase hosted). After migrations run: NOTIFY pgrst, ''reload schema'';';
  WHEN OTHERS THEN
    RAISE NOTICE '032 skipped: %', SQLERRM;
END;
$migration$;
