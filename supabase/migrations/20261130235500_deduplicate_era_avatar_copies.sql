begin;

alter table public.community_era_avatars
  add column content_hash text check (content_hash ~ '^[a-f0-9]{32}$');

-- Manual imports already use a hash suffix. Register one row per existing
-- hash while preserving any historical duplicate avatar selections.
with stored as (
  select member_id, era_id, substring(storage_path from '/([a-f0-9]{32})\.(?:jpg|png|webp)$') as hash
  from public.community_era_avatars
  where is_active
),
indexed as (
  select distinct on (hash) member_id, era_id, hash
  from stored
  where hash is not null
  order by hash, member_id, era_id
)
update public.community_era_avatars avatar
set content_hash = indexed.hash
from indexed
where avatar.member_id = indexed.member_id and avatar.era_id = indexed.era_id;

create unique index era_avatar_unique_content_hash
  on public.community_era_avatars (content_hash) where content_hash is not null;

grant select (content_hash), insert (content_hash) on public.community_era_avatars to authenticated;

create policy "Admins upload content-addressed era portraits"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'archive-images'
    and name ~ '^avatars/catalog/[a-f0-9]{32}\.(jpg|png|webp)$'
    and (select public.editorial_is_active_admin())
  );

notify pgrst, 'reload schema';
commit;
