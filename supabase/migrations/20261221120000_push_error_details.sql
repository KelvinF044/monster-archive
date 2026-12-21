-- Push notifications: remember why a send failed, and stop deleting phones over one kind of notification.
-- Since 2026-12-14 every Daily Archive notification failed on iPhones while videos and news arrived, so the
-- failure counter kept growing and push_report would have deleted those phones at 10 failures.
-- Now: each failure keeps its reason (e.g. "400 BadWebPushTopic"), each dispatch keeps a count per reason,
-- and a phone is only removed when the push service says it is gone (404/410, unchanged) or when it has
-- failed 10 times in a row AND received nothing for 14 days.

alter table public.push_subscriptions
  add column if not exists last_error text,
  add column if not exists last_error_at timestamptz;

alter table public.push_dispatches
  add column if not exists failed integer not null default 0,
  add column if not exists errors jsonb;

drop function if exists public.push_report(text, text, text, text[], text[], text[]);

-- p_reasons[i] describes p_failed[i]. It is optional, so the sender deployed before this migration keeps working.
create or replace function public.push_report(
  p_key text, p_kind text, p_ref text, p_ok text[], p_gone text[], p_failed text[], p_reasons text[] default null
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not push_key_ok(p_key) then raise exception 'not allowed'; end if;

  update push_dispatches set
    recipients = coalesce(array_length(p_ok, 1), 0),
    failed = coalesce(array_length(p_failed, 1), 0),
    errors = (
      select jsonb_object_agg(reason, total)
      from (
        select left(coalesce(r, 'unknown'), 80) as reason, count(*) as total
        from unnest(coalesce(p_failed, '{}'), coalesce(p_reasons, '{}')) as f(endpoint, r)
        where endpoint is not null
        group by 1
      ) grouped
    )
  where kind = p_kind and ref = p_ref;

  update push_subscriptions set last_sent_at = now(), failures = 0 where endpoint = any (p_ok);
  delete from push_subscriptions where endpoint = any (p_gone);

  update push_subscriptions s set
    failures = s.failures + 1,
    last_error = left(coalesce(f.r, 'unknown'), 80),
    last_error_at = now()
  from unnest(coalesce(p_failed, '{}'), coalesce(p_reasons, '{}')) as f(endpoint, r)
  where s.endpoint = f.endpoint;

  delete from push_subscriptions
  where failures >= 10 and coalesce(last_sent_at, created_at) < now() - interval '14 days';
end;
$$;

revoke all on function public.push_report(text, text, text, text[], text[], text[], text[]) from public;
grant execute on function public.push_report(text, text, text, text[], text[], text[], text[]) to anon, authenticated;
