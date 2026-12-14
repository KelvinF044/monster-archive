-- Own, free page-view counter for the daily admin traffic report (D-1, Brasília time).
-- Privacy: no IP, no user agent, no e-mail is stored. A visitor is a random id kept in the
-- browser (localStorage); a logged-in visit stores only the account id, which the report turns
-- into a count. Raw rows are kept for 60 days; the daily totals are kept in site_traffic_daily.

create table if not exists public.site_pageviews (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  day date not null default (now() at time zone 'America/Sao_Paulo')::date,
  visitor_id uuid not null,
  session_id uuid not null,
  user_id uuid,
  path text not null,
  referrer_host text,
  device text not null default 'desktop' check (device in ('mobile', 'tablet', 'desktop')),
  installed boolean not null default false,
  country text,
  locale text,
  new_visitor boolean not null default false
);

create index if not exists site_pageviews_day_idx on public.site_pageviews (day);

create table if not exists public.site_traffic_daily (
  day date primary key,
  report jsonb not null,
  computed_at timestamptz not null default now()
);

alter table public.site_pageviews enable row level security;
alter table public.site_traffic_daily enable row level security;
revoke all on public.site_pageviews, public.site_traffic_daily from anon, authenticated;
grant all on public.site_pageviews, public.site_traffic_daily to service_role;
grant usage, select on sequence public.site_pageviews_id_seq to service_role;

-- Called by /api/track for every page shown. The account id comes from the session, never from the caller.
create or replace function public.record_pageview(
  p_visitor uuid, p_session uuid, p_path text, p_referrer text, p_device text,
  p_installed boolean, p_country text, p_locale text, p_new boolean
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_visitor is null or p_session is null or p_path is null or p_path !~ '^/' then
    return;
  end if;
  insert into site_pageviews (visitor_id, session_id, user_id, path, referrer_host, device, installed, country, locale, new_visitor)
  values (
    p_visitor, p_session, auth.uid(), left(p_path, 200),
    nullif(left(lower(p_referrer), 100), ''),
    case when p_device in ('mobile', 'tablet') then p_device else 'desktop' end,
    coalesce(p_installed, false),
    case when p_country ~ '^[A-Z]{2}$' then p_country end,
    case when p_locale = 'en' then 'en' else 'pt-BR' end,
    coalesce(p_new, false)
  );
end;
$$;

revoke all on function public.record_pageview(uuid, uuid, text, text, text, boolean, text, text, boolean) from public;
grant execute on function public.record_pageview(uuid, uuid, text, text, text, boolean, text, text, boolean) to anon, authenticated, service_role;

-- Totals of one day (Brasília). Saves them in site_traffic_daily and drops raw rows older than 60 days.
create or replace function public.site_traffic_report(p_day date)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  result jsonb;
  day_start timestamptz := (p_day::timestamp at time zone 'America/Sao_Paulo');
begin
  with v as (select * from site_pageviews where day = p_day),
  sessions as (select session_id, count(*) as views from v group by session_id)
  select jsonb_build_object(
    'day', p_day,
    'pageviews', (select count(*) from v),
    'visitors', (select count(distinct visitor_id) from v),
    'sessions', (select count(*) from sessions),
    'bounce_sessions', (select count(*) from sessions where views = 1),
    'new_visitors', (select count(distinct visitor_id) from v where new_visitor),
    'logged_in', (select count(distinct user_id) from v where user_id is not null),
    'installed', (select count(distinct visitor_id) from v where installed),
    'signups', (select count(*) from auth.users where created_at >= day_start and created_at < day_start + interval '1 day'),
    'devices', coalesce((select jsonb_object_agg(device, n) from (select device, count(distinct visitor_id) n from v group by device) d), '{}'),
    'locales', coalesce((select jsonb_object_agg(locale, n) from (select locale, count(distinct visitor_id) n from v where locale is not null group by locale) d), '{}'),
    'top_pages', coalesce((select jsonb_agg(jsonb_build_object('path', path, 'views', n) order by n desc) from (
      select path, count(*) n from v group by path order by n desc limit 8) d), '[]'),
    'countries', coalesce((select jsonb_agg(jsonb_build_object('country', country, 'visitors', n) order by n desc) from (
      select country, count(distinct visitor_id) n from v where country is not null group by country order by n desc limit 6) d), '[]'),
    'referrers', coalesce((select jsonb_agg(jsonb_build_object('host', referrer_host, 'visitors', n) order by n desc) from (
      select referrer_host, count(distinct visitor_id) n from v where referrer_host is not null group by referrer_host order by n desc limit 6) d), '[]'),
    'hours', coalesce((select jsonb_object_agg(h, n) from (
      select extract(hour from created_at at time zone 'America/Sao_Paulo')::int h, count(*) n from v group by 1) d), '{}')
  ) into result;

  insert into site_traffic_daily (day, report, computed_at) values (p_day, result, now())
  on conflict (day) do update set report = excluded.report, computed_at = now();

  delete from site_pageviews where day < p_day - 60;
  return result;
end;
$$;

revoke all on function public.site_traffic_report(date) from public, anon, authenticated;
grant execute on function public.site_traffic_report(date) to service_role;
