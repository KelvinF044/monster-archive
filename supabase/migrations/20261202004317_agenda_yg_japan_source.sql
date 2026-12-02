insert into public.editorial_sources (name, homepage_url, source_kind)
values ('YG Entertainment Japan', 'https://yg-babymonster-official.jp/', 'official_group')
on conflict (name, homepage_url) do nothing;
