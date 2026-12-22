-- Korean and Japanese (beta): translations of the texts that live in the database (news, events, trophies,
-- votes, video collections) and the visitors' "Report translation" notes.
-- A translation belongs to an English text, not to a row: the same sentence in two events is translated once,
-- and an edited text simply asks for a new translation while the English one stays on the screen.
-- Portuguese and English are not touched. The interface texts are in the code (src/lib/i18n/tables).

create table if not exists public.content_translations (
  id uuid primary key default gen_random_uuid(),
  lang text not null check (lang in ('ko', 'ja')),
  -- What the text is and where it appears, for the admin screen.
  kind text not null check (kind in ('news', 'event', 'trophy', 'vote', 'collection', 'watch_link')),
  field text not null check (field in ('title', 'summary', 'body', 'image', 'note', 'category', 'stage', 'description')),
  page text check (page is null or (page like '/%' and char_length(page) <= 300)),
  source text not null check (char_length(source) between 1 and 12000),
  source_hash text generated always as (md5(source)) stored,
  text text check (text is null or char_length(text) between 1 and 12000),
  -- auto: passed the automatic checks; reviewed: a person checked it; failed: English stays on the screen.
  status text not null default 'auto' check (status in ('auto', 'reviewed', 'failed')),
  problems text[] not null default '{}',
  attempts smallint not null default 1 check (attempts between 0 and 100),
  model text check (model is null or char_length(model) <= 120),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'failed' or text is not null),
  unique (lang, source_hash)
);
create index if not exists content_translations_status_idx on public.content_translations (status, updated_at desc);

alter table public.content_translations enable row level security;
revoke all on public.content_translations from public, anon, authenticated;
grant select on public.content_translations to anon, authenticated;
grant insert, update, delete on public.content_translations to authenticated;
grant select, insert, update, delete on public.content_translations to service_role;

-- anon cannot execute editorial_is_active_admin(), so visitors get their own policy.
drop policy if exists "Visitors read finished translations" on public.content_translations;
create policy "Visitors read finished translations" on public.content_translations
  for select to anon using (status <> 'failed');
drop policy if exists "Signed-in users read finished translations" on public.content_translations;
create policy "Signed-in users read finished translations" on public.content_translations
  for select to authenticated using (status <> 'failed' or public.editorial_is_active_admin());
drop policy if exists "Administrators add translations" on public.content_translations;
create policy "Administrators add translations" on public.content_translations
  for insert to authenticated with check (public.editorial_is_active_admin());
drop policy if exists "Administrators edit translations" on public.content_translations;
create policy "Administrators edit translations" on public.content_translations
  for update to authenticated using (public.editorial_is_active_admin()) with check (public.editorial_is_active_admin());
drop policy if exists "Administrators delete translations" on public.content_translations;
create policy "Administrators delete translations" on public.content_translations
  for delete to authenticated using (public.editorial_is_active_admin());

-- Every published English text of the database. Only the functions below read it.
create or replace view public.translatable_texts as
select distinct on (source) kind, field, page, source, sort_date
from (
  select 'news' as kind, field, '/news/' || slug as page, source, published_at as sort_date
  from public.news_articles
  cross join lateral (values ('title', title_en), ('summary', summary_en), ('body', body_en), ('image', cover_image_alt_en)) as texts(field, source)
  where status = 'published' and published_at <= now()
  union all
  select 'event', field, '/schedule/' || slug, source, published_at
  from public.agenda_events
  cross join lateral (values ('title', title_en), ('summary', summary_en)) as texts(field, source)
  where status = 'published' and published_at <= now()
  union all
  select 'watch_link', 'note', '/schedule/' || event.slug, link.note_en, link.created_at
  from public.event_watch_links link join public.agenda_events event on event.id = link.event_id
  where event.status = 'published' and event.published_at <= now()
  union all
  select 'trophy', field, '/status/trophies', source, updated_at
  from public.trophies
  cross join lateral (values ('category', category), ('note', notes_en)) as texts(field, source)
  where is_published
  union all
  select 'vote', field, '/votes', source, updated_at
  from public.vote_campaigns
  cross join lateral (values ('category', category), ('stage', stage), ('note', notes_en)) as texts(field, source)
  where is_published
  union all
  select 'collection', 'description', '/watch/' || slug, description, updated_at
  from public.watch_collections
  where is_active
) texts
where btrim(coalesce(source, '')) <> '' and char_length(source) <= 12000
order by source, sort_date desc nulls last;
revoke all on public.translatable_texts from public, anon, authenticated, service_role;

-- What still needs a translation, newest content first. A text that failed is tried 3 times in all.
create or replace function public.missing_translations(p_limit integer default 40)
returns table (lang text, kind text, field text, page text, source text, attempts smallint, problems text[])
language sql stable security definer set search_path = public
as $$
  select langs.lang, texts.kind, texts.field, texts.page, texts.source, coalesce(done.attempts, 0::smallint), coalesce(done.problems, '{}')
  from translatable_texts texts
  cross join (values ('ko'), ('ja')) as langs(lang)
  left join content_translations done on done.lang = langs.lang and done.source_hash = md5(texts.source)
  where done.id is null or (done.status = 'failed' and done.attempts < 3)
  order by coalesce(done.attempts, 0), texts.sort_date desc nulls last, texts.page, langs.lang
  limit least(greatest(coalesce(p_limit, 40), 1), 200);
$$;
revoke all on function public.missing_translations(integer) from public, anon, authenticated;
grant execute on function public.missing_translations(integer) to authenticated, service_role;

-- "Report translation": a note from any visitor, without account, name or address (IP).
create table if not exists public.translation_reports (
  id uuid primary key default gen_random_uuid(),
  lang text not null check (lang in ('ko', 'ja')),
  page text not null check (page like '/%' and char_length(page) <= 300),
  excerpt text check (excerpt is null or char_length(excerpt) between 1 and 500),
  note text check (note is null or char_length(note) between 1 and 500),
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now(),
  done_at timestamptz,
  check (excerpt is not null or note is not null)
);
create index if not exists translation_reports_open_idx on public.translation_reports (status, created_at desc);

alter table public.translation_reports enable row level security;
revoke all on public.translation_reports from public, anon, authenticated;
grant select, update, delete on public.translation_reports to authenticated;
grant select, insert, update, delete on public.translation_reports to service_role;
drop policy if exists "Administrators read translation reports" on public.translation_reports;
create policy "Administrators read translation reports" on public.translation_reports
  for select to authenticated using (public.editorial_is_active_admin());
drop policy if exists "Administrators close translation reports" on public.translation_reports;
create policy "Administrators close translation reports" on public.translation_reports
  for update to authenticated using (public.editorial_is_active_admin()) with check (public.editorial_is_active_admin());
drop policy if exists "Administrators delete translation reports" on public.translation_reports;
create policy "Administrators delete translation reports" on public.translation_reports
  for delete to authenticated using (public.editorial_is_active_admin());

-- The only way to add a report. The limits protect the table: 40 per hour and 300 open ones for the whole site.
create or replace function public.report_translation(p_lang text, p_page text, p_excerpt text, p_note text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  clean_excerpt text := nullif(btrim(left(coalesce(p_excerpt, ''), 500)), '');
  clean_note text := nullif(btrim(left(coalesce(p_note, ''), 500)), '');
begin
  if p_lang is null or p_lang not in ('ko', 'ja') or p_page is null or p_page not like '/%' or char_length(p_page) > 300
     or (clean_excerpt is null and clean_note is null) then
    return 'invalid';
  end if;
  if exists (
    select 1 from translation_reports
    where status = 'open' and lang = p_lang and page = p_page
      and excerpt is not distinct from clean_excerpt and note is not distinct from clean_note
  ) then
    return 'ok';
  end if;
  if (select count(*) from translation_reports where created_at > now() - interval '1 hour') >= 40
     or (select count(*) from translation_reports where status = 'open') >= 300 then
    return 'busy';
  end if;
  insert into translation_reports (lang, page, excerpt, note) values (p_lang, p_page, clean_excerpt, clean_note);
  return 'ok';
end;
$$;
revoke all on function public.report_translation(text, text, text, text) from public, anon, authenticated;
grant execute on function public.report_translation(text, text, text, text) to anon, authenticated, service_role;
