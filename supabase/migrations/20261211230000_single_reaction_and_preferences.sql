-- MONSTER ARCHIVE
-- 1) One reaction per fan per video (choosing another one replaces it).
-- 2) Fan preferences kept on the account (marathon mode), so they follow the fan across devices.

begin;

-- Keep only the most recent reaction of each fan on each video.
delete from public.video_reactions r
using public.video_reactions newer
where newer.video_id = r.video_id
  and newer.user_id = r.user_id
  and (newer.created_at, newer.reaction) > (r.created_at, r.reaction);

alter table public.video_reactions drop constraint video_reactions_pkey;
alter table public.video_reactions add primary key (video_id, user_id);
grant update (reaction) on public.video_reactions to authenticated;

create policy "Fans change their own reaction"
  on public.video_reactions for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table public.community_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  marathon boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.community_preferences enable row level security;
revoke all on public.community_preferences from public, anon, authenticated;
grant select on public.community_preferences to authenticated;
grant insert (user_id, marathon, updated_at), update (marathon, updated_at) on public.community_preferences to authenticated;

create policy "Fans read their own preferences"
  on public.community_preferences for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Fans create their own preferences"
  on public.community_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Fans update their own preferences"
  on public.community_preferences for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
