begin;

grant update (storage_path, archive_image_url, source_url, image_credit, content_hash)
  on public.community_era_avatars to authenticated;

create policy "Admins replace active era avatars"
  on public.community_era_avatars for update to authenticated
  using (is_active and (select public.editorial_is_active_admin()))
  with check (
    is_active and (select public.editorial_is_active_admin())
    and exists (select 1 from public.members where id = member_id and is_active)
    and exists (select 1 from public.watch_eras where id = era_id and is_active)
  );

create policy "Admins read uploaded era avatar metadata"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'archive-images'
    and name ~ '^avatars/catalog/[a-f0-9]{32}\.(jpg|png|webp)$'
    and (select public.editorial_is_active_admin())
  );

create function public.save_manual_era_avatar(
  member uuid, era uuid, object_path text, expected_reference text, image_source text, credit text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  hash text;
  mime text;
begin
  if not public.editorial_is_active_admin() then
    return 'unavailable';
  end if;

  hash := substring(object_path from '^avatars/catalog/([a-f0-9]{32})\.(?:jpg|png|webp)$');
  mime := case split_part(object_path, '.', 2)
    when 'jpg' then 'image/jpeg' when 'png' then 'image/png' when 'webp' then 'image/webp' end;

  if hash is null or image_source is null or length(image_source) > 2000
    or image_source !~ '^https://[^[:space:]]+$'
    or length(credit) > 200
    or not exists (select 1 from public.members where id = member and is_active)
    or not exists (select 1 from public.watch_eras where id = era and is_active)
  then
    return 'invalid';
  end if;

  if not exists (
    select 1 from storage.objects
    where bucket_id = 'archive-images' and name = object_path
      and metadata->>'mimetype' = mime
      and case when metadata->>'size' ~ '^\d{1,7}$'
        then (metadata->>'size')::int between 16 and 5242880 else false end
  ) then
    return 'imageUnavailable';
  end if;

  if expected_reference is null then
    insert into public.community_era_avatars
      (member_id, era_id, storage_path, source_url, image_credit, content_hash, is_active)
    values (member, era, object_path, image_source, credit, hash, true)
    on conflict (member_id, era_id) do nothing;
  else
    update public.community_era_avatars
    set storage_path = object_path, archive_image_url = null,
        source_url = image_source, image_credit = credit, content_hash = hash
    where member_id = member and era_id = era and is_active
      and coalesce(storage_path, archive_image_url) = expected_reference;
  end if;

  if found then return 'saved'; end if;
  return 'stale';
exception when unique_violation then
  return 'duplicate';
end;
$$;

revoke all on function public.save_manual_era_avatar(uuid, uuid, text, text, text, text) from public;
grant execute on function public.save_manual_era_avatar(uuid, uuid, text, text, text, text) to authenticated;

notify pgrst, 'reload schema';
commit;
