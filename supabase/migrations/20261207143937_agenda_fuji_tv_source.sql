insert into public.editorial_sources (name, homepage_url, source_kind)
values ('Fuji TV', 'https://www.fujitv.co.jp/', 'official_broadcaster')
on conflict (name, homepage_url) do nothing;
