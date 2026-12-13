-- Push notifications for the installed app (free Web Push, no paid service).
-- Fans subscribe anonymously: the browser's push endpoint is the identifier and is never readable by visitors.
-- The sending job uses functions guarded by a key whose SHA-256 is stored in push_settings
-- (set by hand per environment, never committed), so it does not need the service role.

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  topics text[] not null default array['releases', 'videos', 'news', 'schedule', 'birthdays', 'daily'],
  locale text not null default 'pt-BR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_sent_at timestamptz,
  failures integer not null default 0
);

create table if not exists public.push_dispatches (
  kind text not null,
  ref text not null,
  sent_at timestamptz not null default now(),
  recipients integer not null default 0,
  primary key (kind, ref)
);

create table if not exists public.push_settings (
  id boolean primary key default true check (id),
  dispatch_key_sha256 text
);
insert into public.push_settings (id) values (true) on conflict do nothing;

alter table public.push_subscriptions enable row level security;
alter table public.push_dispatches enable row level security;
alter table public.push_settings enable row level security;
revoke all on public.push_subscriptions, public.push_dispatches, public.push_settings from anon, authenticated;
grant all on public.push_subscriptions, public.push_dispatches, public.push_settings to service_role;

create index if not exists push_subscriptions_topics_idx on public.push_subscriptions using gin (topics);

-- Fan side ---------------------------------------------------------------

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
  where t in ('releases', 'videos', 'news', 'schedule', 'birthdays', 'daily');

  insert into push_subscriptions (endpoint, p256dh, auth, topics, locale)
  values (p_endpoint, p_p256dh, p_auth, clean, case when p_locale = 'en' then 'en' else 'pt-BR' end)
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, topics = excluded.topics,
        locale = excluded.locale, updated_at = now(), failures = 0;
  return clean;
end;
$$;

create or replace function public.push_unsubscribe(p_endpoint text)
returns void
language sql security definer set search_path = public
as $$ delete from push_subscriptions where endpoint = p_endpoint; $$;

create or replace function public.push_subscription_topics(p_endpoint text)
returns text[]
language sql stable security definer set search_path = public
as $$ select topics from push_subscriptions where endpoint = p_endpoint; $$;

-- Sending job ------------------------------------------------------------

create or replace function public.push_key_ok(p_key text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(p_key is not null and length(p_key) >= 32
    and encode(sha256(convert_to(p_key, 'UTF8')), 'hex') = (select dispatch_key_sha256 from push_settings where id), false);
$$;

-- Records a notification as sent (returns false if it was already sent) and returns who should get it.
create or replace function public.push_claim(p_key text, p_kind text, p_ref text, p_topic text)
returns table (endpoint text, p256dh text, auth text, locale text)
language plpgsql security definer set search_path = public
as $$
begin
  if not push_key_ok(p_key) then raise exception 'not allowed'; end if;
  insert into push_dispatches (kind, ref) values (p_kind, p_ref) on conflict do nothing;
  if not found then return; end if;
  return query
    select s.endpoint, s.p256dh, s.auth, s.locale from push_subscriptions s where p_topic = any (s.topics);
end;
$$;

-- Marks a claim as already sent without notifying anyone (used for items older than the feature).
create or replace function public.push_mark(p_key text, p_kind text, p_refs text[])
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not push_key_ok(p_key) then raise exception 'not allowed'; end if;
  insert into push_dispatches (kind, ref) select p_kind, r from unnest(p_refs) r on conflict do nothing;
end;
$$;

create or replace function public.push_sent(p_key text, p_kind text, p_refs text[])
returns text[]
language plpgsql stable security definer set search_path = public
as $$
begin
  if not push_key_ok(p_key) then raise exception 'not allowed'; end if;
  return array(select ref from push_dispatches where kind = p_kind and ref = any (p_refs));
end;
$$;

-- Results of a send: counts recipients, drops subscriptions the push service says are gone.
create or replace function public.push_report(p_key text, p_kind text, p_ref text, p_ok text[], p_gone text[], p_failed text[])
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not push_key_ok(p_key) then raise exception 'not allowed'; end if;
  update push_dispatches set recipients = coalesce(array_length(p_ok, 1), 0) where kind = p_kind and ref = p_ref;
  update push_subscriptions set last_sent_at = now(), failures = 0 where endpoint = any (p_ok);
  delete from push_subscriptions where endpoint = any (p_gone);
  update push_subscriptions set failures = failures + 1 where endpoint = any (p_failed);
  delete from push_subscriptions where failures >= 10;
end;
$$;

revoke all on function public.push_key_ok(text) from public, anon, authenticated;
grant execute on function public.push_subscribe(text, text, text, text[], text) to anon, authenticated;
grant execute on function public.push_unsubscribe(text) to anon, authenticated;
grant execute on function public.push_subscription_topics(text) to anon, authenticated;
grant execute on function public.push_claim(text, text, text, text) to anon, authenticated;
grant execute on function public.push_mark(text, text, text[]) to anon, authenticated;
grant execute on function public.push_sent(text, text, text[]) to anon, authenticated;
grant execute on function public.push_report(text, text, text, text[], text[], text[]) to anon, authenticated;
