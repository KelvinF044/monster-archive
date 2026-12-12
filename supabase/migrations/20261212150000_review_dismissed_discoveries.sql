BEGIN;

-- Videos the editor chose to ignore in the review inbox are kept apart from
-- the baseline ("seen") recorded on the first scan of each source, so the
-- inbox can list the baseline videos that never entered the archive.
ALTER TABLE public.watch_import_discoveries
  DROP CONSTRAINT IF EXISTS watch_import_discoveries_status_check;
ALTER TABLE public.watch_import_discoveries
  ADD CONSTRAINT watch_import_discoveries_status_check
  CHECK (status IN ('new', 'seen', 'dismissed'));

CREATE INDEX IF NOT EXISTS watch_import_discoveries_seen_idx
  ON public.watch_import_discoveries (first_seen_at DESC) WHERE status = 'seen';

COMMIT;
