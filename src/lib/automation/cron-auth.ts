/**
 * Who may start the scheduled jobs (discovery, Spotify): the daily Vercel Cron (CRON_SECRET), the GitHub
 * Actions fallback (DISCOVERY_TRIGGER_SECRET) and the database's own pg_cron, which already keeps the
 * notification sender's key in its vault (PUSH_DISPATCH_KEY), so no new secret had to be created.
 */
export function cronAuthorized(authorization: string | null) {
  const allowed = [process.env.CRON_SECRET, process.env.DISCOVERY_TRIGGER_SECRET, process.env.PUSH_DISPATCH_KEY]
    .filter((secret): secret is string => Boolean(secret));
  return allowed.length > 0 && allowed.some((secret) => authorization === `Bearer ${secret}`);
}
