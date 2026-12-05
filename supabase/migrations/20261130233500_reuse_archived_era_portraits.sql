begin;

-- Preserve the original portrait when the visual studio replaces a member's
-- main image. The seed references existing public archive files by URL.
alter table public.community_era_avatars
  alter column storage_path drop not null,
  add column archive_image_url text,
  add constraint era_avatar_exactly_one_storage_source
    check (num_nonnulls(storage_path, archive_image_url) = 1),
  add constraint era_avatar_archive_image_url
    check (archive_image_url ~ '^https://(zkqmkifkthtkbrdoxijw|ufcbebuuzflslmufrshb)\.supabase\.co/storage/v1/object/public/archive-images/member/[a-z0-9-]+\.(png|jpe?g|webp)$');

grant select (archive_image_url) on public.community_era_avatars to anon, authenticated;

with identified_portraits(member_slug, era_slug, object_name, original_source) as (
  values
    ('ruka', 'deserve', 'ruka-dc4ddd7e-1886-4cc2-aa36-ddacdc51bc96.jpg',
     'https://kpop.fandom.com/wiki/Ruka_(BABYMONSTER)/Gallery?file=BABYMONSTER_Ruka_Deserve_concept_photo.png'),
    ('rami', 'drip', 'rami-7bbcb411-8a1c-4d28-94eb-3eea3fd76a8b.jpg', null)
)
insert into public.community_era_avatars
  (member_id, era_id, archive_image_url, source_url, image_credit, is_active)
select m.id, e.id, m.image_url, coalesce(p.original_source, m.image_url), 'YG ENTERTAINMENT', true
from identified_portraits p
join public.members m on m.slug = p.member_slug and m.is_active
join public.watch_eras e on e.slug = p.era_slug and e.is_active
where m.image_url in (
  'https://zkqmkifkthtkbrdoxijw.supabase.co/storage/v1/object/public/archive-images/member/' || p.object_name,
  'https://ufcbebuuzflslmufrshb.supabase.co/storage/v1/object/public/archive-images/member/' || p.object_name
)
on conflict (member_id, era_id) do nothing;

notify pgrst, 'reload schema';
commit;
