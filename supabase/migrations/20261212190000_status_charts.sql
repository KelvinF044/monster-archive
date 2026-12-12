-- Status > Charts: Spotify numbers read once a day from kworb.net (unofficial
-- fan source, credited on the page) and a daily YouTube snapshot that starts
-- collecting history for the YouTube part of the page.

-- 1. Spotify albums and tracks as listed by kworb (ids are Spotify ids).
CREATE TABLE public.spotify_albums (
  spotify_id text PRIMARY KEY CHECK (spotify_id ~ '^[A-Za-z0-9]{10,40}$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 300),
  era_id uuid REFERENCES public.watch_eras (id) ON DELETE SET NULL,
  is_hidden boolean NOT NULL DEFAULT false,
  display_order integer,
  first_seen_on date NOT NULL DEFAULT current_date,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.spotify_tracks (
  spotify_id text PRIMARY KEY CHECK (spotify_id ~ '^[A-Za-z0-9]{10,40}$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 300),
  album_id text REFERENCES public.spotify_albums (spotify_id) ON DELETE SET NULL,
  -- suggested = proposed by the site (stream totals add up), waiting for the
  -- administrator; confirmed = checked by a person; none = single/other.
  album_status text NOT NULL DEFAULT 'none' CHECK (album_status IN ('none', 'suggested', 'confirmed')),
  is_hidden boolean NOT NULL DEFAULT false,
  first_seen_on date NOT NULL DEFAULT current_date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (album_status = 'none' OR album_id IS NOT NULL)
);
CREATE INDEX spotify_tracks_album_idx ON public.spotify_tracks (album_id);

-- 2. One row per item per kworb data day ("Last updated" date on kworb).
CREATE TABLE public.spotify_daily_streams (
  item_type text NOT NULL CHECK (item_type IN ('artist', 'album', 'track')),
  spotify_id text NOT NULL,
  data_date date NOT NULL,
  total_streams bigint NOT NULL CHECK (total_streams >= 0),
  daily_streams bigint CHECK (daily_streams >= 0),
  fetched_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_type, spotify_id, data_date)
);
CREATE INDEX spotify_daily_streams_date_idx ON public.spotify_daily_streams (data_date DESC);

-- 3. Monthly listeners (kworb listeners list), one row per day it was read.
CREATE TABLE public.spotify_listener_snapshots (
  snapshot_date date PRIMARY KEY,
  listeners bigint NOT NULL CHECK (listeners >= 0),
  daily_change bigint,
  rank integer,
  peak_rank integer,
  peak_listeners bigint,
  fetched_at timestamptz NOT NULL DEFAULT now()
);

-- 4. YouTube history (not public yet). Kept for 30 days unless the YouTube
-- "Analytics & Reporting" amendment is accepted (then up to 36 months).
CREATE TABLE public.youtube_channel_daily (
  channel_id text NOT NULL,
  snapshot_date date NOT NULL,
  subscriber_count bigint,
  view_count bigint,
  video_count integer,
  fetched_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (channel_id, snapshot_date)
);

CREATE TABLE public.watch_video_daily_views (
  video_id uuid NOT NULL REFERENCES public.watch_videos (id) ON DELETE CASCADE,
  snapshot_date date NOT NULL,
  view_count bigint NOT NULL CHECK (view_count >= 0),
  PRIMARY KEY (video_id, snapshot_date)
);
CREATE INDEX watch_video_daily_views_date_idx ON public.watch_video_daily_views (snapshot_date);

-- 5. Access. Spotify numbers are public; the administrator curates albums,
-- tracks and can run the update; the cron (service_role) writes everything.
ALTER TABLE public.spotify_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spotify_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spotify_daily_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spotify_listener_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.youtube_channel_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_video_daily_views ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.spotify_albums, public.spotify_tracks, public.spotify_daily_streams,
  public.spotify_listener_snapshots, public.youtube_channel_daily, public.watch_video_daily_views
  FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.spotify_albums, public.spotify_tracks, public.spotify_daily_streams,
  public.spotify_listener_snapshots TO anon, authenticated;
GRANT INSERT, UPDATE ON public.spotify_albums, public.spotify_tracks, public.spotify_daily_streams,
  public.spotify_listener_snapshots TO authenticated;
GRANT SELECT ON public.youtube_channel_daily, public.watch_video_daily_views TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.spotify_albums, public.spotify_tracks, public.spotify_daily_streams,
  public.spotify_listener_snapshots, public.youtube_channel_daily, public.watch_video_daily_views TO service_role;

CREATE POLICY "Anyone can read Spotify albums" ON public.spotify_albums FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read Spotify tracks" ON public.spotify_tracks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read Spotify streams" ON public.spotify_daily_streams FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read Spotify listeners" ON public.spotify_listener_snapshots FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Administrators add Spotify albums" ON public.spotify_albums FOR INSERT TO authenticated WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators edit Spotify albums" ON public.spotify_albums FOR UPDATE TO authenticated USING (public.editorial_is_active_admin()) WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators add Spotify tracks" ON public.spotify_tracks FOR INSERT TO authenticated WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators edit Spotify tracks" ON public.spotify_tracks FOR UPDATE TO authenticated USING (public.editorial_is_active_admin()) WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators add Spotify streams" ON public.spotify_daily_streams FOR INSERT TO authenticated WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators fix Spotify streams" ON public.spotify_daily_streams FOR UPDATE TO authenticated USING (public.editorial_is_active_admin()) WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators add Spotify listeners" ON public.spotify_listener_snapshots FOR INSERT TO authenticated WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators fix Spotify listeners" ON public.spotify_listener_snapshots FOR UPDATE TO authenticated USING (public.editorial_is_active_admin()) WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators read YouTube channel history" ON public.youtube_channel_daily FOR SELECT TO authenticated USING (public.editorial_is_active_admin());
CREATE POLICY "Administrators read YouTube video history" ON public.watch_video_daily_views FOR SELECT TO authenticated USING (public.editorial_is_active_admin());

-- 6. Run history for the source health panel.
ALTER TABLE public.automation_runs DROP CONSTRAINT IF EXISTS automation_runs_job_check;
ALTER TABLE public.automation_runs ADD CONSTRAINT automation_runs_job_check
  CHECK (job IN ('discover_content', 'review_digest', 'spotify_charts'));

-- 7. Album of each current track, worked out on 2026-12-12 from kworb's
-- numbers: the stream totals of these tracks add up exactly to the album
-- total. They start as "suggested" until the administrator confirms them.
INSERT INTO public.spotify_albums (spotify_id, title, display_order) VALUES
  ('0eSbsl3j8jz96LC2NCLPc4', 'BABYMONS7ER', 1),
  ('6Lp82GTJXzgtIopT0g7N7k', 'DRIP', 2),
  ('2Accppyz0p8XZaSSCIAuDK', 'WE GO UP', 3),
  ('1VmMG3mtIWHWm618Cwiku7', '춤 (CHOOM)', 4),
  ('1HpYnZeul7WTVb7nl20pET', '2025 BABYMONSTER 1st WORLD TOUR <HELLO MONSTERS> IN JAPAN ～2025.04.13 K-ARENA YOKOHAMA～', 5)
ON CONFLICT (spotify_id) DO NOTHING;

UPDATE public.spotify_albums AS album SET era_id = era.id
FROM public.watch_eras AS era
WHERE album.era_id IS NULL AND era.slug = CASE album.spotify_id
  WHEN '0eSbsl3j8jz96LC2NCLPc4' THEN 'sheesh'
  WHEN '6Lp82GTJXzgtIopT0g7N7k' THEN 'drip'
  WHEN '2Accppyz0p8XZaSSCIAuDK' THEN 'we-go-up'
  WHEN '1VmMG3mtIWHWm618Cwiku7' THEN 'choom'
END;

INSERT INTO public.spotify_tracks (spotify_id, title, album_id, album_status) VALUES
  ('1njlnn8ZKHI77Pe9szIONR', 'SHEESH', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('7GDgpad2BQVuDUzaxHFakc', 'LIKE THAT', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('580sy6eZ6j0LrjvayPKD0k', 'DREAM', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('2TDIYXFSaesHBw3ZtWpFev', 'MONSTERS (Intro)', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('2MQmaHNnCCuisRHu551ZQq', 'BATTER UP (7 ver.)', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('3RbulqgQKpX4OvvESysMI1', 'Stuck In The Middle (7 ver.)', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('2fJgQ2gjt5boaD9sMqwMTw', 'Stuck In The Middle (Remix)', '0eSbsl3j8jz96LC2NCLPc4', 'suggested'),
  ('198zDKzyktXRG1PGpidY9h', 'DRIP', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('6b6KXDbDn0s0Jepxm8a3nr', 'FOREVER', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('0QICKhP44TRnb4EurQ3tN9', 'BILLIONAIRE', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('0Rq9lIn9fl4wiW9Tg72ifr', 'CLIK CLAK', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('3entdIWiOuQfcXIkJEABsV', 'Really Like You', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('7uGZIgNGAM4y7cyLj9SPlw', 'Love In My Heart', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('2prYdDrdqzyZgk2PyXps1F', 'Woke Up In Tokyo (RUKA & ASA)', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('5Mysty4YeFTdu2Xm7O2yHM', 'Love, Maybe', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('0cbsrQokJdLSJSmIh2yIi7', 'BATTER UP (Remix) - Bonus Track', '6Lp82GTJXzgtIopT0g7N7k', 'suggested'),
  ('49DTiFx70EuJLV7hDsCo6z', 'WE GO UP', '2Accppyz0p8XZaSSCIAuDK', 'suggested'),
  ('7jp2VW62Yt2bDOaRas3hR6', 'PSYCHO', '2Accppyz0p8XZaSSCIAuDK', 'suggested'),
  ('5S0QxfYABBoLI4sMk2aCa2', 'SUPA DUPA LUV', '2Accppyz0p8XZaSSCIAuDK', 'suggested'),
  ('4s31m7ZtBWsK3BfndIGP4E', 'WILD', '2Accppyz0p8XZaSSCIAuDK', 'suggested'),
  ('4cox7ONwuCwUvfZ9fsGDVu', 'CHOOM', '1VmMG3mtIWHWm618Cwiku7', 'suggested'),
  ('4ni36cZOQZldZGpHyLHFqX', 'MOON', '1VmMG3mtIWHWm618Cwiku7', 'suggested'),
  ('7vKgGaEDN3shr8HBlCbIWg', 'I LIKE IT', '1VmMG3mtIWHWm618Cwiku7', 'suggested'),
  ('1vvoCAUWVRBjCarEvB6Khd', 'LOCKED IN', '1VmMG3mtIWHWm618Cwiku7', 'suggested'),
  ('1bQJ6yV9pX39EAiQVVIn19', 'DRIP (Remix) - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('2QUXe4UdzwuDUG7HMJwVYT', 'CLAP YOUR HANDS ～ Go Away (2NE1 Cover) - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('2Fv6ExytN2R2t7eulA0RH8', 'BATTER UP - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('34EpRuC8cHDA7Bu1p7psAe', 'SHEESH - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('7t52nyhDgvEjmrOjqkjxe5', 'CLIK CLAK - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('3YtM4yX5TnyH4faW7AAZb4', 'LIKE THAT - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('6bHm7vxU8xUrLFqzFF2wzZ', 'BILLIONAIRE - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('7ry3S9PuQILIWa6eerHmiY', 'Really Like You - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('4lgUZTacVsjJQWygyiRXpd', 'Love In My Heart - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('2MqZsUDQ0uUh0Gb298ZYHu', 'DREAM - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('02TOwv0p8ILEyMbPQB2WP4', 'FOREVER - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('4Agq7rg61ozrRpHIJ79Bsm', 'Woke Up In Tokyo (RUKA & ASA) - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested'),
  ('4PrBX9DDuDlXlrEkarHmbR', 'Love, Maybe - Live Version', '1HpYnZeul7WTVb7nl20pET', 'suggested')
ON CONFLICT (spotify_id) DO NOTHING;
