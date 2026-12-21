-- Roadmap stage 3: more news sources, a review queue that cleans itself, "noted" on regional
-- YouTube alerts and scheduled YouTube premieres.

-- 1. News taken out of the queue automatically: status 'rejected' plus the reason, so an editor can
--    see and undo it. auto_archived_at stays after an undo: the item is not archived twice.
alter table public.editorial_candidates
  add column if not exists auto_archived_at timestamptz,
  add column if not exists auto_archive_reason text
    check (auto_archive_reason is null or auto_archive_reason in ('stale', 'off_topic'));

create or replace function public.automation_archive_news(p_ids uuid[], p_reason text)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare changed integer;
begin
  update public.editorial_candidates
    set status = 'rejected', auto_archived_at = pg_catalog.now(), auto_archive_reason = p_reason
    where id = any(p_ids) and kind = 'news' and status = 'pending' and auto_archived_at is null;
  get diagnostics changed = row_count;
  return changed;
end;
$$;
revoke all on function public.automation_archive_news(uuid[], text) from public, anon, authenticated;
grant execute on function public.automation_archive_news(uuid[], text) to service_role;

-- 2. "Noted": the alert stays quiet while YouTube reports the same problem and comes back if it changes.
alter table public.watch_playback_checks add column if not exists acknowledged_reason text;

create or replace view public.watch_playback_alerts with (security_invoker = true) as
select checks.video_id, video.title, checks.reason, checks.checked_at,
  coalesce(checks.acknowledged_reason = checks.reason, false) as acknowledged
from public.watch_playback_checks as checks
join public.watch_videos as video
  on video.id = checks.video_id and video.youtube_video_id = checks.youtube_video_id
where video.status = 'published' and checks.reason is not null;

-- 3. When a video of the official channel is scheduled as a premiere (or live stream).
alter table public.watch_import_discoveries add column if not exists premiere_at timestamptz;

-- 4. News sources. The searches accept only the newsrooms listed in search-outlets.ts and credit each one.
insert into public.editorial_sources (name, homepage_url, feed_url, source_kind, discovery_method, is_active)
values
  ('Soompi', 'https://www.soompi.com/', 'https://www.soompi.com/feed', 'trusted_press', 'rss', true),
  ('Busca de notícias em coreano', 'https://www.bing.com/news',
   'https://www.bing.com/news/search?q=%EB%B2%A0%EC%9D%B4%EB%B9%84%EB%AA%AC%EC%8A%A4%ED%84%B0&format=rss&setlang=ko&cc=KR&qft=sortbydate%3D%221%22',
   'trusted_press', 'rss', true),
  ('Busca de notícias em japonês', 'https://www.bing.com/news',
   'https://www.bing.com/news/search?q=BABYMONSTER+%E3%83%99%E3%82%A4%E3%83%93%E3%83%BC%E3%83%A2%E3%83%B3%E3%82%B9%E3%82%BF%E3%83%BC&format=rss&setlang=ja&cc=JP&qft=sortbydate%3D%221%22',
   'trusted_press', 'rss', true),
  ('Busca de notícias em inglês', 'https://www.bing.com/news',
   'https://www.bing.com/news/search?q=BABYMONSTER&format=rss&setlang=en&cc=US&qft=sortbydate%3D%221%22',
   'trusted_press', 'rss', true)
on conflict (name, homepage_url) do nothing;
