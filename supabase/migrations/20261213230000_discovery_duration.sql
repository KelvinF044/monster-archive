-- Full catalog scan: keep each discovered video's length so very short clips
-- (YouTube Shorts) can be suggested as "probably skip" in the review inbox.
alter table public.watch_import_discoveries
  add column if not exists duration_seconds integer
  check (duration_seconds is null or duration_seconds >= 0);
