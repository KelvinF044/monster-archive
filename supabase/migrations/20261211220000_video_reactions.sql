-- MONSTER ARCHIVE
-- Quick reactions on videos (💜 love, 🔥 fire, 😭 cry). Signed-in fans react; everyone sees the totals.

begin;

create table public.video_reactions (
  video_id uuid not null references public.watch_videos (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  reaction text not null check (reaction in ('love', 'fire', 'cry')),
  created_at timestamptz not null default now(),
  primary key (video_id, user_id, reaction)
);

create index video_reactions_user_idx on public.video_reactions (user_id, video_id);

alter table public.video_reactions enable row level security;
revoke all on public.video_reactions from public, anon, authenticated;
grant select, delete on public.video_reactions to authenticated;
grant insert (video_id, user_id, reaction) on public.video_reactions to authenticated;

create policy "Fans read their own reactions"
  on public.video_reactions for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Fans react to published videos"
  on public.video_reactions for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.watch_videos v where v.id = video_reactions.video_id and v.status = 'published')
  );

create policy "Fans remove their own reactions"
  on public.video_reactions for delete to authenticated
  using (user_id = (select auth.uid()));

-- Totals only (never who reacted), for anyone, for published videos.
create or replace function public.video_reaction_totals(target_video uuid)
returns table (reaction text, total bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select r.reaction, count(*)::bigint
  from public.video_reactions r
  join public.watch_videos v on v.id = r.video_id and v.status = 'published'
  where r.video_id = target_video
  group by r.reaction;
$$;

revoke all on function public.video_reaction_totals(uuid) from public;
grant execute on function public.video_reaction_totals(uuid) to anon, authenticated;

commit;
