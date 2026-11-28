BEGIN;

CREATE TABLE public.watch_playback_checks (
  video_id uuid NOT NULL REFERENCES public.watch_videos(id) ON DELETE CASCADE,
  youtube_video_id text NOT NULL CHECK (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  reason text CHECK (reason IN ('unavailable', 'embedding_disabled', 'blocked_in_brazil', 'regional_restriction')),
  checked_at timestamptz NOT NULL,
  PRIMARY KEY (video_id, youtube_video_id)
);

ALTER TABLE public.watch_playback_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.watch_playback_checks FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.watch_playback_checks TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.watch_playback_checks TO authenticated;

CREATE POLICY "Active administrators can manage playback checks"
  ON public.watch_playback_checks FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.admin_users AS admin
    WHERE admin.user_id = (SELECT auth.uid()) AND admin.is_active
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.admin_users AS admin
    WHERE admin.user_id = (SELECT auth.uid()) AND admin.is_active
  ));

CREATE VIEW public.watch_playback_alerts WITH (security_invoker = true) AS
SELECT checks.video_id, video.title, checks.reason, checks.checked_at
FROM public.watch_playback_checks AS checks
JOIN public.watch_videos AS video
  ON video.id = checks.video_id AND video.youtube_video_id = checks.youtube_video_id
WHERE video.status = 'published' AND checks.reason IS NOT NULL;

REVOKE ALL ON public.watch_playback_alerts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.watch_playback_alerts TO authenticated, service_role;

CREATE FUNCTION public.record_watch_playback_checks(p_checks jsonb, p_checked_at timestamptz)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  INSERT INTO public.watch_playback_checks AS existing (video_id, youtube_video_id, reason, checked_at)
  SELECT video.id, video.youtube_video_id, check_result.reason, p_checked_at
  FROM jsonb_to_recordset(p_checks) AS check_result(video_id uuid, youtube_video_id text, reason text)
  JOIN public.watch_videos AS video ON video.id = check_result.video_id
    AND video.youtube_video_id = check_result.youtube_video_id AND video.status = 'published'
  ON CONFLICT (video_id, youtube_video_id) DO UPDATE
  SET reason = excluded.reason, checked_at = excluded.checked_at
  WHERE existing.checked_at <= excluded.checked_at;
$$;

REVOKE EXECUTE ON FUNCTION public.record_watch_playback_checks(jsonb, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_watch_playback_checks(jsonb, timestamptz) TO authenticated, service_role;

COMMIT;
