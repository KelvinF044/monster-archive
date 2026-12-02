begin;

create table community_private.daily_archive_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  play_date date not null references public.daily_archive_rounds(play_date) on delete cascade,
  guesses text[] not null check (cardinality(guesses) > 0),
  solved boolean not null,
  published boolean not null default false check (not published or solved),
  primary key (user_id, play_date)
);

alter table community_private.daily_archive_entries enable row level security;
revoke all on community_private.daily_archive_entries from public, anon, authenticated;
create index daily_archive_published_date_idx
  on community_private.daily_archive_entries (play_date) where published;

-- The app already holds this key for the schedule. In ranking requests it
-- also certifies that any submitted slug passed the server's catalog check.
create function community_private.daily_archive_rank_answer(p_day date)
returns text
language sql stable security invoker set search_path = ''
as $$
  select r.video_slug
  from public.daily_archive_rounds r
  where r.play_date = p_day
    and r.play_date = (statement_timestamp() at time zone 'America/Sao_Paulo')::date
    and r.reader_key_hash = encode(sha256(convert_to(
      nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-daily-archive-key', 'UTF8'
    )), 'hex');
$$;

create function community_private.daily_archive_rank_progress(p_day date, p_slug text, p_start boolean)
returns text[]
language plpgsql security definer set search_path = ''
as $$
declare
  player uuid := auth.uid();
  answer text := community_private.daily_archive_rank_answer(p_day);
  saved text[];
begin
  if answer is null or not community_private.account_enabled() then
    raise insufficient_privilege;
  end if;

  if p_slug is not null and (p_start or exists (
    select 1 from community_private.daily_archive_entries e
    where e.user_id = player and e.play_date = p_day
  )) then
    insert into community_private.daily_archive_entries as entry (user_id, play_date, guesses, solved)
    values (player, p_day, array[p_slug], p_slug = answer)
    on conflict (user_id, play_date) do update
      set guesses = array_append(entry.guesses, p_slug), solved = (p_slug = answer)
      where not entry.solved and not (p_slug = any(entry.guesses))
    returning entry.guesses into saved;
  end if;

  if saved is null then
    select e.guesses into saved from community_private.daily_archive_entries e
    where e.user_id = player and e.play_date = p_day;
  end if;
  return saved;
end;
$$;

create function community_private.daily_archive_rank_publish(p_day date, p_publish boolean)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if p_publish is null or community_private.daily_archive_rank_answer(p_day) is null
    or not community_private.account_enabled() then
    raise insufficient_privilege;
  end if;
  if p_publish and not exists (
    select 1 from public.community_profiles p
    where p.user_id = auth.uid() and not p.moderation_hidden
  ) then
    return false;
  end if;

  update community_private.daily_archive_entries e set published = p_publish
  where e.user_id = auth.uid() and e.play_date = p_day and e.solved;
  return found;
end;
$$;

create function community_private.daily_archive_rank_boards(p_day date)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  monday date := date_trunc('week', p_day::timestamp)::date;
  player uuid := case when community_private.account_enabled() then auth.uid() end;
  result jsonb;
begin
  if community_private.daily_archive_rank_answer(p_day) is null then
    raise insufficient_privilege;
  end if;

  with visible as (
    select e.user_id, e.play_date, p.handle, cardinality(e.guesses) as attempts
    from community_private.daily_archive_entries e
    join public.community_profiles p on p.user_id = e.user_id and not p.moderation_hidden
    join auth.users u on u.id = e.user_id and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= statement_timestamp())
    where e.published and e.play_date between monday and p_day
  ), daily as (
    select user_id, handle, attempts, rank() over (order by attempts) as position
    from visible where play_date = p_day
  ), weekly as (
    select user_id, handle, count(*) as wins, sum(attempts) as attempts,
      rank() over (order by count(*) desc, sum(attempts)) as position
    from visible group by user_id, handle
  )
  select jsonb_build_object(
    'weekStart', monday, 'weekEnd', monday + 6,
    'daily', coalesce((select jsonb_agg(to_jsonb(top) order by top.position, top.handle) from (
      select handle, attempts, position from daily order by position, handle limit 10
    ) top), '[]'::jsonb),
    'weekly', coalesce((select jsonb_agg(to_jsonb(top) order by top.position, top.handle) from (
      select handle, wins, attempts, position from weekly order by position, handle limit 10
    ) top), '[]'::jsonb),
    'myDaily', (select position from daily where user_id = player),
    'myWeekly', (select position from weekly where user_id = player),
    'signedIn', player is not null,
    'canPublish', exists (
      select 1 from public.community_profiles p where p.user_id = player and not p.moderation_hidden
    ),
    'eligible', exists (
      select 1 from community_private.daily_archive_entries e
      where e.user_id = player and e.play_date = p_day and e.solved
    ),
    'published', exists (
      select 1 from community_private.daily_archive_entries e
      where e.user_id = player and e.play_date = p_day and e.published
    )
  ) into result;
  return result;
end;
$$;

create function public.daily_archive_rank_progress(p_day date, p_slug text, p_start boolean)
returns text[] language sql security invoker set search_path = ''
as $$ select community_private.daily_archive_rank_progress(p_day, p_slug, p_start); $$;

create function public.daily_archive_rank_publish(p_day date, p_publish boolean)
returns boolean language sql security invoker set search_path = ''
as $$ select community_private.daily_archive_rank_publish(p_day, p_publish); $$;

create function public.daily_archive_rank_boards(p_day date)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select community_private.daily_archive_rank_boards(p_day); $$;

revoke all on function community_private.daily_archive_rank_answer(date),
  community_private.daily_archive_rank_progress(date, text, boolean),
  community_private.daily_archive_rank_publish(date, boolean),
  community_private.daily_archive_rank_boards(date),
  public.daily_archive_rank_progress(date, text, boolean),
  public.daily_archive_rank_publish(date, boolean),
  public.daily_archive_rank_boards(date) from public, anon, authenticated;

grant execute on function community_private.daily_archive_rank_progress(date, text, boolean),
  community_private.daily_archive_rank_publish(date, boolean),
  public.daily_archive_rank_progress(date, text, boolean),
  public.daily_archive_rank_publish(date, boolean) to authenticated;

grant execute on function community_private.daily_archive_rank_boards(date),
  public.daily_archive_rank_boards(date) to anon, authenticated;

commit;
