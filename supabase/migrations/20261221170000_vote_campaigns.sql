-- Central de Votações: award votes where fans can help BABYMONSTER, curated by the administrator.
-- Every vote needs a source link. Rows start as drafts until a person checks them in /admin/votes.
-- Also adds the optional "votes" notification topic (a daily reminder while a vote is open).

create table if not exists public.vote_campaigns (
  id uuid primary key default gen_random_uuid(),
  award text not null check (char_length(award) between 1 and 160),
  category text check (category is null or char_length(category) between 1 and 200),
  category_pt text check (category_pt is null or char_length(category_pt) between 1 and 200),
  -- Round or phase, e.g. "Round 1 (40% of the vote)".
  stage text check (stage is null or char_length(stage) between 1 and 120),
  stage_pt text check (stage_pt is null or char_length(stage_pt) between 1 and 120),
  -- Apps where the vote happens (guides in src/lib/votes/platforms.ts).
  platforms text[] not null default '{}' check (platforms <@ array[
    'whosfan', 'mnet_plus', 'coogoong', 'choeaedol', 'idolchamp', 'upick', 'fancast', 'podoal', 'starplay', 'mubeat', 'other'
  ]::text[]),
  vote_url text check (vote_url is null or (char_length(vote_url) <= 608 and vote_url ~ '^https://[^\s]{4,}$')),
  source_url text not null check (char_length(source_url) <= 608 and source_url ~ '^https://[^\s]{4,}$'),
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  -- Votes renew every day (fans can mark "I voted today").
  daily_reset boolean not null default true,
  notes_pt text check (notes_pt is null or char_length(notes_pt) <= 600),
  notes_en text check (notes_en is null or char_length(notes_en) <= 600),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (closes_at > opens_at)
);
create index if not exists vote_campaigns_open_idx on public.vote_campaigns (is_published, closes_at);

alter table public.vote_campaigns enable row level security;
revoke all on public.vote_campaigns from public, anon, authenticated;
grant select on public.vote_campaigns to anon, authenticated;
grant insert, update, delete on public.vote_campaigns to authenticated;
grant select, insert, update, delete on public.vote_campaigns to service_role;

-- anon cannot execute editorial_is_active_admin(), so visitors get their own policy.
drop policy if exists "Visitors read published votes" on public.vote_campaigns;
create policy "Visitors read published votes" on public.vote_campaigns
  for select to anon using (is_published);
drop policy if exists "Signed-in users read published votes" on public.vote_campaigns;
create policy "Signed-in users read published votes" on public.vote_campaigns
  for select to authenticated using (is_published or public.editorial_is_active_admin());
drop policy if exists "Administrators add votes" on public.vote_campaigns;
create policy "Administrators add votes" on public.vote_campaigns
  for insert to authenticated with check (public.editorial_is_active_admin());
drop policy if exists "Administrators edit votes" on public.vote_campaigns;
create policy "Administrators edit votes" on public.vote_campaigns
  for update to authenticated using (public.editorial_is_active_admin()) with check (public.editorial_is_active_admin());
drop policy if exists "Administrators delete votes" on public.vote_campaigns;
create policy "Administrators delete votes" on public.vote_campaigns
  for delete to authenticated using (public.editorial_is_active_admin());

-- Starting list (drafts), researched on 2026-12-21: Hanteo Music Awards 2026, BABYMONSTER among the
-- 40 HANTEO TOP 10 (main prize) nominees; Whosfan, Mnet Plus and coogoong count 1:1:1.
insert into public.vote_campaigns (award, category, category_pt, stage, stage_pt, platforms, source_url, opens_at, closes_at, notes_pt, notes_en)
select * from (values
  ('Hanteo Music Awards 2026', 'HANTEO TOP 10 (main prize)', 'HANTEO TOP 10 (prêmio principal)',
   'Round 1 (40% of the vote)', 'Fase 1 (vale 40% dos votos)', array['whosfan', 'mnet_plus', 'coogoong'],
   'https://sports.khan.co.kr/en/article/202612150746007', timestamptz '2026-12-18 11:00+09', timestamptz '2026-12-30 23:59+09',
   'Os três apps valem o mesmo peso. Resultado em 25/01/2027 e cerimônia em 29/01/2027.',
   'The three apps count the same. Winners on 2027-01-25, ceremony on 2027-01-29.'),
  ('Hanteo Music Awards 2026', 'HANTEO TOP 10 (main prize)', 'HANTEO TOP 10 (prêmio principal)',
   'Round 2 (60% of the vote)', 'Fase 2 (vale 60% dos votos)', array['whosfan', 'mnet_plus', 'coogoong'],
   'https://sports.khan.co.kr/en/article/202612150746007', timestamptz '2026-12-31 11:00+09', timestamptz '2027-01-14 23:59+09',
   'Os três apps valem o mesmo peso. Resultado em 25/01/2027 e cerimônia em 29/01/2027.',
   'The three apps count the same. Winners on 2027-01-25, ceremony on 2027-01-29.')
) as seed(award, category, category_pt, stage, stage_pt, platforms, source_url, opens_at, closes_at, notes_pt, notes_en)
where not exists (select 1 from public.vote_campaigns v where v.award = seed.award and v.stage = seed.stage);

-- Notifications: new optional topic "votes".
create or replace function public.push_subscribe(p_endpoint text, p_p256dh text, p_auth text, p_topics text[], p_locale text)
returns text[]
language plpgsql security definer set search_path = public
as $$
declare
  clean text[];
begin
  if p_endpoint is null or p_endpoint !~ '^https://' or length(p_endpoint) > 1000
     or coalesce(length(p_p256dh), 0) not between 40 and 200 or coalesce(length(p_auth), 0) not between 10 and 100 then
    raise exception 'invalid subscription';
  end if;
  select coalesce(array_agg(distinct t), '{}') into clean
  from unnest(coalesce(p_topics, '{}')) as t
  where t in ('releases', 'videos', 'news', 'schedule', 'birthdays', 'daily', 'votes');

  insert into push_subscriptions (endpoint, p256dh, auth, topics, locale)
  values (p_endpoint, p_p256dh, p_auth, clean, case when p_locale = 'en' then 'en' else 'pt-BR' end)
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, topics = excluded.topics,
        locale = excluded.locale, updated_at = now(), failures = 0;
  return clean;
end;
$$;
