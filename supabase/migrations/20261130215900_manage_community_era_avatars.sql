begin;

alter table public.community_era_avatars
  add column image_credit text check (char_length(image_credit) between 1 and 200);

grant select (is_active) on public.community_era_avatars to anon, authenticated;
grant select (source_url, image_credit), insert (member_id, era_id, storage_path, source_url, image_credit, is_active)
  on public.community_era_avatars to authenticated;

create policy "Admins add era avatars"
  on public.community_era_avatars for insert to authenticated
  with check (
    (select public.editorial_is_active_admin())
    and exists (select 1 from public.members where id = member_id and is_active)
    and exists (select 1 from public.watch_eras where id = era_id and is_active)
  );

create policy "Admins upload era portraits"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'archive-images'
    and name ~ '^avatars/[a-f0-9-]{36}/[a-f0-9-]{36}/[a-f0-9]{32}\.(jpg|png|webp)$'
    and (select public.editorial_is_active_admin())
  );

notify pgrst, 'reload schema';
commit;
