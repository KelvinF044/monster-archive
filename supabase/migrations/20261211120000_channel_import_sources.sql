BEGIN;

-- Import sources can now be a whole YouTube channel (its uploads playlist),
-- optionally narrowed by words that must appear in the video title. This lets
-- the daily search watch official channels (BABYMONSTER, YG, music shows)
-- and not only hand-picked playlists.
ALTER TABLE public.watch_import_sources
  ADD COLUMN source_type text NOT NULL DEFAULT 'playlist',
  ADD COLUMN title_filter text;

ALTER TABLE public.watch_import_sources
  ADD CONSTRAINT watch_import_sources_source_type_check
    CHECK (source_type IN ('playlist', 'channel')),
  ADD CONSTRAINT watch_import_sources_title_filter_length
    CHECK (title_filter IS NULL OR char_length(title_filter) BETWEEN 1 AND 300);

COMMENT ON COLUMN public.watch_import_sources.source_type IS
  'playlist: a hand-picked playlist. channel: the uploads playlist of a channel; only the newest uploads are scanned.';
COMMENT ON COLUMN public.watch_import_sources.title_filter IS
  'Optional words separated by | ; a video is considered only when its title contains one of them (case-insensitive).';

COMMIT;
