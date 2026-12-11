-- Daily Archive, stage 1: admins schedule rounds from the Admin and a daily job
-- fills empty days. Past rounds stay locked (players' results reference them).
begin;

grant insert, update, delete on table public.daily_archive_rounds to authenticated;
grant select, insert on table public.daily_archive_rounds to service_role;

create policy "Admins can read all Daily Archive rounds"
  on public.daily_archive_rounds for select
  to authenticated
  using (exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid()) and a.is_active = true
  ));

create policy "Admins can schedule Daily Archive rounds from today on"
  on public.daily_archive_rounds for insert
  to authenticated
  with check (
    play_date >= (now() at time zone 'America/Sao_Paulo')::date
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid()) and a.is_active = true
    )
  );

create policy "Admins can change future Daily Archive rounds"
  on public.daily_archive_rounds for update
  to authenticated
  using (
    play_date > (now() at time zone 'America/Sao_Paulo')::date
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid()) and a.is_active = true
    )
  )
  with check (play_date > (now() at time zone 'America/Sao_Paulo')::date);

create policy "Admins can remove future Daily Archive rounds"
  on public.daily_archive_rounds for delete
  to authenticated
  using (
    play_date > (now() at time zone 'America/Sao_Paulo')::date
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid()) and a.is_active = true
    )
  );

commit;
