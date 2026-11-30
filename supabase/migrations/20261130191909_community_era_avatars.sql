begin;

create table public.community_era_avatars (
  member_id uuid not null references public.members(id) on delete cascade,
  era_id uuid not null references public.watch_eras(id) on delete cascade,
  storage_path text not null unique check (
    storage_path ~ '^avatars/[a-z0-9/_-]+\.(webp|png|jpg|jpeg)$'
  ),
  source_url text not null check (source_url ~ '^https://[^[:space:]]+$'),
  is_active boolean not null default false,
  primary key (member_id, era_id)
);

alter table public.community_era_avatars enable row level security;
revoke all on public.community_era_avatars from public, anon, authenticated;
grant select (member_id, era_id, storage_path) on public.community_era_avatars to anon, authenticated;

create policy "Read active era avatars"
  on public.community_era_avatars for select to anon, authenticated
  using (is_active);

alter table public.community_profiles
  add column avatar_era_id uuid,
  add constraint community_profile_avatar_needs_member check (
    avatar_era_id is null or avatar_member_id is not null
  ),
  add constraint community_profile_era_avatar_fk
    foreign key (avatar_member_id, avatar_era_id)
    references public.community_era_avatars(member_id, era_id)
    on delete set null (avatar_era_id);

create index community_profiles_era_avatar
  on public.community_profiles (avatar_member_id, avatar_era_id) where avatar_era_id is not null;

grant select (avatar_era_id) on public.community_profiles to anon;
grant update (avatar_era_id) on public.community_profiles to authenticated;

-- Existing versions of the profile editor only save the member. A member
-- change must clear the old era before the foreign key checks the new row.
create function community_private.clear_era_avatar_on_member_change() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.avatar_era_id := null;
  return new;
end;
$$;

revoke all on function community_private.clear_era_avatar_on_member_change()
  from public, anon, authenticated;

create trigger clear_era_avatar_on_member_change
  before update of avatar_member_id on public.community_profiles
  for each row when (old.avatar_member_id is distinct from new.avatar_member_id)
  execute function community_private.clear_era_avatar_on_member_change();

create function public.save_community_profile_with_avatar(
  profile_handle text, profile_display_name text, profile_bio text, profile_avatar_member_id uuid,
  profile_avatar_era_id uuid, profile_bias_member_id uuid, profile_favorite_era_id uuid,
  profile_theme text, profile_is_public boolean, profile_share_favorites boolean, profile_share_history boolean
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if profile_avatar_era_id is not null and not exists (
    select 1 from public.community_era_avatars
    where member_id = profile_avatar_member_id and era_id = profile_avatar_era_id
  ) then
    raise check_violation using message = 'Invalid avatar era for this member';
  end if;

  perform public.save_community_profile(
    profile_handle, profile_display_name, profile_bio, profile_avatar_member_id,
    profile_bias_member_id, profile_favorite_era_id, profile_theme, profile_is_public,
    profile_share_favorites, profile_share_history
  );

  update public.community_profiles set avatar_era_id = profile_avatar_era_id
    where user_id = (select auth.uid());
end;
$$;

revoke all on function public.save_community_profile_with_avatar(text, text, text, uuid, uuid, uuid, uuid, text, boolean, boolean, boolean)
  from public, anon, authenticated;
grant execute on function public.save_community_profile_with_avatar(text, text, text, uuid, uuid, uuid, uuid, text, boolean, boolean, boolean)
  to authenticated;

commit;
