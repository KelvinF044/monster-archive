BEGIN;

-- 1. Scheduled jobs run with the service role. New Supabase projects no longer
-- grant table access to that role automatically, which made the daily
-- YouTube refresh fail with "permission denied for table watch_videos".
-- Grant only what the scheduled jobs read or write.
GRANT SELECT, UPDATE, DELETE ON public.watch_videos TO service_role;
GRANT SELECT, UPDATE ON public.watch_import_sources TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.editorial_sources TO service_role;
GRANT SELECT, INSERT ON public.editorial_candidates TO service_role;
GRANT SELECT ON public.news_article_sources TO service_role;
GRANT SELECT ON public.agenda_events TO service_role;
GRANT SELECT ON public.agenda_event_sources TO service_role;

-- 2. Marks when the scheduled scan recorded the baseline of each playlist.
ALTER TABLE public.watch_import_sources
  ADD COLUMN discovery_baseline_at timestamptz;

-- Videos found in the registered YouTube playlists that are not yet in the
-- archive. The first scan of a playlist records its current videos as
-- "seen" (baseline) so only videos added afterwards are reported as new.
CREATE TABLE public.watch_import_discoveries (
  source_id uuid NOT NULL REFERENCES public.watch_import_sources(id) ON DELETE CASCADE,
  youtube_video_id text NOT NULL CHECK (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 300),
  thumbnail_url text,
  playlist_added_at timestamptz,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'seen')),
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_id, youtube_video_id)
);

CREATE INDEX watch_import_discoveries_new_idx
  ON public.watch_import_discoveries (first_seen_at DESC) WHERE status = 'new';

ALTER TABLE public.watch_import_discoveries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.watch_import_discoveries FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.watch_import_discoveries TO service_role;
GRANT SELECT, UPDATE ON public.watch_import_discoveries TO authenticated;

CREATE POLICY "Active administrators can review playlist discoveries"
  ON public.watch_import_discoveries FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.admin_users AS admin
    WHERE admin.user_id = (SELECT auth.uid()) AND admin.is_active
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.admin_users AS admin
    WHERE admin.user_id = (SELECT auth.uid()) AND admin.is_active
  ));

-- 3. One row per scheduled discovery run, shown on the admin dashboard.
CREATE TABLE public.automation_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job text NOT NULL CHECK (job IN ('discover_content')),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX automation_runs_job_started_idx
  ON public.automation_runs (job, started_at DESC);

ALTER TABLE public.automation_runs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.automation_runs FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.automation_runs TO service_role;
GRANT SELECT ON public.automation_runs TO authenticated;

CREATE POLICY "Active administrators can read automation runs"
  ON public.automation_runs FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.admin_users AS admin
    WHERE admin.user_id = (SELECT auth.uid()) AND admin.is_active
  ));

COMMIT;
