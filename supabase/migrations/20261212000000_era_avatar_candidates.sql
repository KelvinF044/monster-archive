-- Era photo suggestions collected from the K-pop Fandom wiki galleries.
-- Candidates are private to admins. Nothing reaches profiles until an admin picks one,
-- which copies it into community_era_avatars through save_manual_era_avatar.
begin;

create table public.community_era_avatar_candidates (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  era_id uuid not null references public.watch_eras(id) on delete cascade,
  storage_path text not null check (storage_path ~ '^avatars/catalog/[a-f0-9]{32}\.(jpg|png|webp)$'),
  source_url text not null unique check (source_url ~ '^https://[^[:space:]]+$' and length(source_url) <= 2000),
  caption text check (char_length(caption) <= 300),
  position integer not null default 0,
  dismissed boolean not null default false,
  created_at timestamptz not null default now()
);

create index community_era_avatar_candidates_pair
  on public.community_era_avatar_candidates (member_id, era_id, position);

alter table public.community_era_avatar_candidates enable row level security;
revoke all on public.community_era_avatar_candidates from public, anon, authenticated;
grant select, insert, delete, update (dismissed) on public.community_era_avatar_candidates to authenticated;

create policy "Admins manage era avatar candidates"
  on public.community_era_avatar_candidates for all to authenticated
  using ((select public.editorial_is_active_admin()))
  with check ((select public.editorial_is_active_admin()));

notify pgrst, 'reload schema';
commit;
