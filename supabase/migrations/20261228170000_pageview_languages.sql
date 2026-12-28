-- The visit counter only knew English and Portuguese: Korean and Japanese readers were counted as English.
-- Only the accepted languages change. Permissions stay as they are.
create or replace function public.record_pageview(
  p_visitor uuid, p_session uuid, p_path text, p_referrer text, p_device text,
  p_installed boolean, p_country text, p_locale text, p_new boolean
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_visitor is null or p_session is null or p_path is null or p_path !~ '^/' then
    return;
  end if;
  insert into site_pageviews (visitor_id, session_id, user_id, path, referrer_host, device, installed, country, locale, new_visitor)
  values (
    p_visitor, p_session, auth.uid(), left(p_path, 200),
    nullif(left(lower(p_referrer), 100), ''),
    case when p_device in ('mobile', 'tablet') then p_device else 'desktop' end,
    coalesce(p_installed, false),
    case when p_country ~ '^[A-Z]{2}$' then p_country end,
    case when p_locale in ('en', 'ko', 'ja') then p_locale else 'pt-BR' end,
    coalesce(p_new, false)
  );
end;
$$;
