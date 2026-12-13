-- Minute-precise push notifications (free, inside Supabase): every minute the database checks whether a
-- comeback reminder (1 day before, midnight in Korea, 1h, 10 min, on time) or a birthday (00:00 KST) is due
-- and, only then, calls the site's sender. The GitHub workflow keeps running every 15 minutes for the rest.
--
-- Needs two Vault secrets per environment (set by hand, never committed):
--   push_dispatch_url  e.g. https://www.themonsterarchive.com/api/cron/push-dispatch
--   push_dispatch_key  the same value as the PUSH_DISPATCH_KEY variable on Vercel
-- Without them (test database) the job does nothing.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create or replace function public.push_precise_tick()
returns void
language plpgsql security definer set search_path = public, extensions
as $$
declare
  target text;
  secret text;
  due boolean;
begin
  select
    exists (
      select 1
      from agenda_events e,
        lateral (values
          (e.starts_at - interval '24 hours'),
          ((date_trunc('day', e.starts_at at time zone 'Asia/Seoul')) at time zone 'Asia/Seoul'),
          (e.starts_at - interval '1 hour'),
          (e.starts_at - interval '10 minutes'),
          (e.starts_at)
        ) as stage(at)
      where e.status = 'published' and e.category = 'release' and e.time_kind = 'timed'
        and e.starts_at between now() - interval '1 hour' and now() + interval '25 hours'
        and stage.at between now() - interval '90 seconds' and now() + interval '15 seconds'
    )
    or to_char(now() at time zone 'Asia/Seoul', 'HH24:MI') in ('00:00', '00:01')
  into due;
  if not due then return; end if;

  select decrypted_secret into target from vault.decrypted_secrets where name = 'push_dispatch_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'push_dispatch_key';
  if target is null or secret is null then return; end if;

  perform net.http_get(
    url := target,
    headers := jsonb_build_object('Authorization', 'Bearer ' || secret),
    timeout_milliseconds := 30000
  );
end;
$$;

revoke all on function public.push_precise_tick() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'push-precise';
select cron.schedule('push-precise', '* * * * *', $$select public.push_precise_tick()$$);
