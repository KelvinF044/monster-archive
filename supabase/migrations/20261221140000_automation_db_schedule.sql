-- Content discovery every hour and the Spotify check every 30 minutes, started by the database itself.
-- GitHub's schedules turned out unreliable: from 17 to 21/12 the 3-hourly discovery ran 2-5 times a day
-- (gaps of up to 9 hours) and the 30-minute Spotify check 2-6 times a day instead of 34.
-- Same free approach as the notifications (pg_cron + pg_net): it reuses the site address and the key that
-- the vault already holds for the notification sender, so there is nothing new to configure.
-- Where the vault has no such secrets (the test project), the calls do nothing.
-- The daily Vercel crons and the GitHub workflows stay as fallbacks; the jobs skip work already done.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create or replace function public.automation_call(p_path text)
returns void
language plpgsql security definer set search_path = public, extensions
as $$
declare
  site text;
  secret text;
begin
  if p_path not in ('/api/cron/discover-content', '/api/cron/spotify-charts') then
    raise exception 'unknown job';
  end if;
  select substring(decrypted_secret from '^(https://[^/]+)') into site from vault.decrypted_secrets where name = 'push_dispatch_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'push_dispatch_key';
  if site is null or secret is null then return; end if;

  perform net.http_get(
    url := site || p_path,
    headers := jsonb_build_object('Authorization', 'Bearer ' || secret),
    timeout_milliseconds := 60000
  );
end;
$$;

revoke all on function public.automation_call(text) from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname in ('content-discovery-hourly', 'spotify-charts-half-hourly');
-- Minute 40: away from the GitHub run (minute 15) and the Vercel crons (minute 0).
select cron.schedule('content-discovery-hourly', '40 * * * *', $$select public.automation_call('/api/cron/discover-content')$$);
-- 9h to 23h35 in Brasília (12:00-02:59 UTC), like the GitHub workflow.
select cron.schedule('spotify-charts-half-hourly', '5,35 0-2,12-23 * * *', $$select public.automation_call('/api/cron/spotify-charts')$$);
