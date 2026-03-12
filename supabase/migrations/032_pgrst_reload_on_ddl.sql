-- Notify PostgREST to reload schema after any DDL (e.g. ALTER TABLE ADD COLUMN)
-- So new columns are visible without manual NOTIFY.
CREATE OR REPLACE FUNCTION public.pgrst_watch() RETURNS event_trigger
  LANGUAGE plpgsql AS $$
BEGIN
  NOTIFY pgrst, 'reload schema';
END;
$$;

DROP EVENT TRIGGER IF EXISTS pgrst_watch;
CREATE EVENT TRIGGER pgrst_watch
  ON ddl_command_end
  EXECUTE FUNCTION public.pgrst_watch();
