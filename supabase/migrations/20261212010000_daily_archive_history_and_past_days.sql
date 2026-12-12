-- Daily Archive, stage 4:
-- 1) the server may read past rounds (not only today and yesterday) so players
--    can replay earlier days outside the leaderboards. Future rounds stay hidden.
-- 2) signed-in players can read their own results to see stats on any device.
begin;

drop policy "Daily Archive server can read current and previous rounds" on public.daily_archive_rounds;

create policy "Daily Archive server can read current and past rounds"
  on public.daily_archive_rounds for select
  to anon, authenticated
  using (
    play_date <= (now() at time zone 'America/Sao_Paulo')::date
    and reader_key_hash = encode(sha256(convert_to(
      nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-daily-archive-key',
      'UTF8'
    )), 'hex')
  );

create function community_private.daily_archive_my_history()
returns table (play_date date, attempts integer, solved boolean, video_slug text)
language sql stable security definer set search_path = ''
as $$
  select e.play_date, cardinality(e.guesses), e.solved,
         case when e.solved then r.video_slug end
  from community_private.daily_archive_entries e
  join public.daily_archive_rounds r on r.play_date = e.play_date
  where e.user_id = auth.uid() and community_private.account_enabled()
  order by e.play_date desc
  limit 400;
$$;

create function public.daily_archive_my_history()
returns table (play_date date, attempts integer, solved boolean, video_slug text)
language sql stable security invoker set search_path = ''
as $$ select * from community_private.daily_archive_my_history(); $$;

revoke all on function community_private.daily_archive_my_history(),
  public.daily_archive_my_history() from public, anon, authenticated;
grant execute on function community_private.daily_archive_my_history(),
  public.daily_archive_my_history() to authenticated;

commit;
