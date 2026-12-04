begin;

create function community_private.daily_archive_rank_progress(
  p_day date, p_slug text, p_start boolean, p_auto_publish boolean
)
returns text[]
language plpgsql security definer set search_path = ''
as $$
declare
  player uuid := auth.uid();
  answer text := community_private.daily_archive_rank_answer(p_day);
  saved text[];
  won boolean;
  publish_win boolean;
begin
  if answer is null or not community_private.account_enabled() then
    raise insufficient_privilege;
  end if;

  if p_slug is not null and (p_start or exists (
    select 1 from community_private.daily_archive_entries e
    where e.user_id = player and e.play_date = p_day
  )) then
    won := p_slug = answer;
    publish_win := won and p_auto_publish is true and exists (
      select 1 from public.community_profiles p
      where p.user_id = player and not p.moderation_hidden
    );

    insert into community_private.daily_archive_entries as entry (user_id, play_date, guesses, solved, published)
    values (player, p_day, array[p_slug], won, publish_win)
    on conflict (user_id, play_date) do update
      set guesses = array_append(entry.guesses, p_slug),
          solved = excluded.solved,
          published = excluded.published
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

-- Existing deployments still require explicit publication until the notice
-- and automatic publication are released together.
create or replace function community_private.daily_archive_rank_progress(p_day date, p_slug text, p_start boolean)
returns text[] language sql security definer set search_path = ''
as $$
  select community_private.daily_archive_rank_progress(p_day, p_slug, p_start, false);
$$;

create function public.daily_archive_rank_progress(p_day date, p_slug text, p_start boolean, p_auto_publish boolean)
returns text[] language sql security invoker set search_path = ''
as $$
  select community_private.daily_archive_rank_progress(p_day, p_slug, p_start, p_auto_publish);
$$;

revoke all on function community_private.daily_archive_rank_progress(date, text, boolean, boolean),
  public.daily_archive_rank_progress(date, text, boolean, boolean) from public, anon, authenticated;

grant execute on function community_private.daily_archive_rank_progress(date, text, boolean, boolean),
  public.daily_archive_rank_progress(date, text, boolean, boolean) to authenticated;

commit;
