-- Security, stage 1: the Admin requires two-step verification (TOTP).
--
-- An admin signed in with only the password has an "aal1" session. Every admin
-- permission in the database now requires an "aal2" session (password + code
-- from the authenticator app). This protects the data even if someone calls
-- the database API directly with a stolen password.
--
-- 1. admin_users rows are only visible to aal2 sessions. Every RLS policy that
--    checks "exists (select 1 from admin_users ...)" runs as the signed-in user,
--    so it fails for aal1 sessions automatically.
-- 2. The two helper functions that check the admin role are updated as well,
--    because SECURITY DEFINER functions that call them bypass RLS.
-- 3. admin_mfa_pending() tells the signed-in user (only about themselves) that
--    they are an admin who still has to finish the two-step verification.
begin;

create or replace function public.session_is_aal2()
returns boolean
language sql
stable
set search_path to ''
as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;

revoke all on function public.session_is_aal2() from public;
grant execute on function public.session_is_aal2() to authenticated, service_role;

drop policy if exists "Admin access requires two-step verification" on public.admin_users;
create policy "Admin access requires two-step verification"
  on public.admin_users
  as restrictive
  for select
  to authenticated
  using ((select public.session_is_aal2()));

create or replace function public.editorial_is_active_admin()
returns boolean
language sql
stable
set search_path to ''
as $$
  select public.session_is_aal2() and exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid()) and a.is_active = true
  );
$$;

create or replace function community_private.moderation_role()
returns text
language sql
stable security definer
set search_path to ''
as $$
  select case
    when not community_private.account_enabled() then null
    when public.session_is_aal2()
      and exists (select 1 from public.admin_users where user_id = auth.uid() and is_active) then 'admin'
    when exists (select 1 from public.community_moderators where user_id = auth.uid() and is_active) then 'moderator'
  end;
$$;

create or replace function public.admin_mfa_pending()
returns boolean
language sql
stable security definer
set search_path to ''
as $$
  select community_private.account_enabled()
    and not public.session_is_aal2()
    and exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid()) and a.is_active = true
    );
$$;

revoke all on function public.admin_mfa_pending() from public, anon;
grant execute on function public.admin_mfa_pending() to authenticated;

commit;
