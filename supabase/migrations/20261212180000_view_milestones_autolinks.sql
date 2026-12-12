-- Stage 5 of the automatic import:
-- 1. daily YouTube view counts (own table, so the archive activity log is not
--    flooded by daily updates) and view milestones (100M, 500M...) that the
--    editor can turn into news;
-- 2. the scheduled search links published events to the video of the same
--    program on the same day (service role needs to read and write links).
BEGIN;

CREATE TABLE public.watch_video_stats (
  video_id uuid PRIMARY KEY REFERENCES public.watch_videos (id) ON DELETE CASCADE,
  view_count bigint NOT NULL CHECK (view_count >= 0),
  refreshed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.watch_video_milestones (
  video_id uuid NOT NULL REFERENCES public.watch_videos (id) ON DELETE CASCADE,
  milestone bigint NOT NULL CHECK (milestone > 0),
  view_count bigint NOT NULL CHECK (view_count >= milestone),
  reached_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'used', 'dismissed')),
  PRIMARY KEY (video_id, milestone)
);

CREATE INDEX watch_video_milestones_new_idx
  ON public.watch_video_milestones (reached_at DESC) WHERE status = 'new';

ALTER TABLE public.watch_video_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_video_milestones ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.watch_video_stats FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.watch_video_milestones FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.watch_video_stats TO authenticated;
GRANT SELECT, UPDATE (status) ON public.watch_video_milestones TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.watch_video_stats TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.watch_video_milestones TO service_role;

CREATE POLICY "Active administrators can read view counts"
  ON public.watch_video_stats FOR SELECT TO authenticated
  USING ((SELECT public.editorial_is_active_admin()));
CREATE POLICY "Active administrators can read milestones"
  ON public.watch_video_milestones FOR SELECT TO authenticated
  USING ((SELECT public.editorial_is_active_admin()));
CREATE POLICY "Active administrators can mark milestones"
  ON public.watch_video_milestones FOR UPDATE TO authenticated
  USING ((SELECT public.editorial_is_active_admin()))
  WITH CHECK ((SELECT public.editorial_is_active_admin()));

-- The scheduled search reads published content and writes event-video links.
GRANT SELECT ON public.members, public.watch_eras, public.agenda_event_members, public.agenda_event_articles,
  public.news_article_members, public.watch_video_members TO service_role;
GRANT SELECT, INSERT ON public.agenda_event_videos TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
