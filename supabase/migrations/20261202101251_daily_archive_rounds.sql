create table public.daily_archive_rounds (
  play_date date primary key,
  video_slug text not null check (length(btrim(video_slug)) > 0),
  hints_pt_br text[] not null check (
    cardinality(hints_pt_br) = 3 and array_position(hints_pt_br, null) is null
  ),
  hints_en text[] not null check (
    cardinality(hints_en) = 3 and array_position(hints_en, null) is null
  ),
  reader_key_hash text not null check (reader_key_hash ~ '^[0-9a-f]{64}$')
);

alter table public.daily_archive_rounds enable row level security;
revoke all on table public.daily_archive_rounds from public, anon, authenticated;

grant select (play_date, video_slug, hints_pt_br, hints_en)
  on table public.daily_archive_rounds to anon, authenticated;

-- The app's server sends a scoped read key. Only today's and yesterday's rounds
-- can be read with it. The digest stays in the database.
create policy "Daily Archive server can read current and previous rounds"
  on public.daily_archive_rounds for select
  to anon, authenticated
  using (
    play_date between (now() at time zone 'America/Sao_Paulo')::date - 1
                  and (now() at time zone 'America/Sao_Paulo')::date
    and reader_key_hash = encode(sha256(convert_to(
      nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-daily-archive-key',
      'UTF8'
    )), 'hex')
  );
