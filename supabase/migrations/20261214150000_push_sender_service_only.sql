-- Security: the notification sender's own functions are no longer callable with the public key.
--
-- push_claim, push_mark, push_sent and push_report were open to visitors (anon) and signed-in fans
-- through the database API, guarded only by PUSH_DISPATCH_KEY. They hand out every subscriber's push
-- keys, so from now on they also require the service role: the site's sender
-- (src/lib/push/dispatch.ts) calls them with SUPABASE_SERVICE_ROLE_KEY, and each call still checks
-- PUSH_DISPATCH_KEY. Deploy the site change before applying this migration, or notifications stop.
--
-- Unchanged on purpose (fans use them from the browser): push_subscribe, push_unsubscribe,
-- push_subscription_topics. The database job (push_precise_tick) is unchanged: it only calls the
-- site's sender over HTTP.
begin;

revoke all on function public.push_claim(text, text, text, text) from public, anon, authenticated;
revoke all on function public.push_mark(text, text, text[]) from public, anon, authenticated;
revoke all on function public.push_sent(text, text, text[]) from public, anon, authenticated;
revoke all on function public.push_report(text, text, text, text[], text[], text[]) from public, anon, authenticated;

grant execute on function public.push_claim(text, text, text, text) to service_role;
grant execute on function public.push_mark(text, text, text[]) to service_role;
grant execute on function public.push_sent(text, text, text[]) to service_role;
grant execute on function public.push_report(text, text, text, text[], text[], text[]) to service_role;

-- push_key_ok runs inside the functions above (as their owner), so it needs no grant.

commit;
