/**
 * Source health: computed from the automatic search history
 * (automation_runs), so no extra table is needed. A source that keeps failing
 * for 3 days raises an alert on the dashboard and in the daily e-mail.
 */

export const ALERT_AFTER_DAYS = 3;
const WINDOW_DAYS = 7;

export type HealthArea = "videos" | "news" | "agenda" | "charts";
export type HealthStatus = "ok" | "failing" | "alert" | "pending";

export type SourceHealth = {
  area: HealthArea;
  name: string;
  status: HealthStatus;
  /** When the current run of failures started (oldest failing check). */
  failingSince: string | null;
  lastOk: string | null;
  lastChecked: string | null;
  failedChecks: number;
  reason: string | null;
};

export type HealthRun = { finished_at: string | null; started_at?: string | null; summary: unknown };

type Step = { ok?: boolean; value?: Record<string, unknown> };

const AGENDA_LABELS: Record<string, string> = {
  "yg-schedule": "YG Entertainment",
  "yg-japan": "YG Entertainment Japan",
  choom: "BABYMONSTER World Tour (CHOOM)",
  coachella: "Coachella",
  sbs: "SBS",
  "fuji-tv": "Fuji TV",
};

const strings = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : null;
const record = (value: unknown) => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

function stepOf(summary: unknown, area: HealthArea): Step | null {
  const key = area === "videos" ? "playlists" : area;
  const step = record(summary)[key];
  return step && typeof step === "object" ? step as Step : null;
}

type Check = { at: string; checked: Set<string> | null; failed: Set<string>; reasons: Record<string, unknown> };

function checksFor(runs: HealthRun[], area: HealthArea): Check[] {
  const checks: Check[] = [];
  for (const run of runs) {
    const at = run.finished_at ?? run.started_at;
    const step = stepOf(run.summary, area);
    // A step that failed as a whole (for example no YouTube key) says nothing
    // about each source, so it is skipped.
    if (!at || !step?.ok) continue;
    const value = step.value ?? {};
    const failed = strings(area === "agenda" ? value.unavailable : value.failedSources) ?? [];
    const checked = strings(value.checked);
    checks.push({ at, checked: checked ? new Set(checked) : null, failed: new Set(failed), reasons: record(value.failureReasons) });
  }
  return checks;
}

function healthOf(area: HealthArea, name: string, checks: Check[], now: number, createdAt?: string): SourceHealth {
  let failedChecks = 0, failingSince: string | null = null, lastOk: string | null = null, lastChecked: string | null = null;
  let reason: string | null = null;
  let streak = true;
  for (const check of checks) {
    const included = check.checked ? check.checked.has(name) || check.failed.has(name) : !createdAt || Date.parse(check.at) >= Date.parse(createdAt);
    if (!included) continue;
    lastChecked ??= check.at;
    if (check.failed.has(name)) {
      if (streak) {
        failedChecks += 1;
        failingSince = check.at;
        if (reason === null && typeof check.reasons[name] === "string") reason = check.reasons[name] as string;
      }
    } else {
      streak = false;
      lastOk = check.at;
      break;
    }
  }
  let status: HealthStatus = "pending";
  if (lastChecked) {
    if (!failedChecks) status = "ok";
    else status = failingSince && now - Date.parse(failingSince) >= ALERT_AFTER_DAYS * 86_400_000 ? "alert" : "failing";
  }
  return {
    area, name: area === "agenda" ? AGENDA_LABELS[name] ?? name : name,
    status, failingSince: failedChecks ? failingSince : null, lastOk, lastChecked, failedChecks, reason,
  };
}

function namesFor(checks: Check[]) {
  // The newest run that lists what it checked defines the current sources;
  // older runs only recorded failures.
  const latest = checks.find((check) => check.checked);
  if (latest?.checked) return [...new Set([...latest.checked, ...latest.failed])];
  return [...new Set(checks.flatMap((check) => [...check.failed]))];
}

const ORDER: Record<HealthStatus, number> = { alert: 0, failing: 1, pending: 2, ok: 3 };

/** Health of every source, worst first. `videoSources` are the active video sources. */
export function sourceHealth(runs: HealthRun[], videoSources: { name: string; createdAt?: string }[], now = Date.now()): SourceHealth[] {
  const result: SourceHealth[] = [];
  for (const area of ["videos", "news", "agenda"] as HealthArea[]) {
    const checks = checksFor(runs, area);
    if (area === "videos") {
      for (const source of videoSources) result.push(healthOf(area, source.name, checks, now, source.createdAt));
    } else {
      for (const name of namesFor(checks)) result.push(healthOf(area, name, checks, now));
    }
  }
  return result.sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.area.localeCompare(b.area) || a.name.localeCompare(b.name));
}

/**
 * kworb (Spotify numbers for Status > Charts). "Waiting" runs are normal
 * (kworb had no new day yet); it fails when kworb cannot be read, and raises
 * an alert when no new day was saved for 3 days.
 */
export function chartsHealth(runs: HealthRun[], now = Date.now()): SourceHealth {
  type Summary = { status?: string; error?: string | null };
  const items = runs.map((run) => ({ at: run.finished_at ?? run.started_at ?? null, summary: record(run.summary) as Summary })).filter((run) => run.at);
  const lastChecked = items[0]?.at ?? null;
  const lastOk = items.find((run) => run.summary.status === "updated")?.at ?? null;
  const failures: typeof items = [];
  for (const run of items) { if (run.summary.status === "failed") failures.push(run); else break; }
  let status: HealthStatus = "pending";
  if (lastChecked) {
    const stale = !lastOk || now - Date.parse(lastOk) >= ALERT_AFTER_DAYS * 86_400_000;
    status = stale ? "alert" : failures.length ? "failing" : "ok";
  }
  return {
    area: "charts", name: "kworb.net (Spotify)", status,
    failingSince: failures.length ? failures[failures.length - 1].at : null,
    lastOk, lastChecked, failedChecks: failures.length,
    reason: failures[0]?.summary.error ?? null,
  };
}

/** Plain-language reason, as an English key translated by the admin dictionary. */
export function reasonKey(reason: string | null) {
  if (!reason) return null;
  const status = /HTTP (\d{3})/.exec(reason)?.[1];
  if (status === "401" || status === "403") return "The site blocked the automatic reading";
  if (status === "404") return "Page or channel not found";
  if (status === "429") return "Too many requests; the site asked us to wait";
  if (status && status.startsWith("5")) return "The site was down or with errors";
  if (/timeout|aborted/i.test(reason)) return "The site took too long to answer";
  if (/x_setup|x_access|x_credits/.test(reason)) return "X needs a paid access token";
  return null;
}

type Queryable = {
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: unknown) => {
        gte: (column: string, value: string) => {
          order: (column: string, options: { ascending: boolean }) => {
            limit: (count: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
          };
        };
      };
    };
  };
};

/** Loads the last week of searches and the active video sources. Works with the admin and the service clients. */
export async function loadSourceHealth(db: unknown, now = new Date()) {
  const client = db as Queryable;
  const since = new Date(now.getTime() - WINDOW_DAYS * 86_400_000).toISOString();
  const [runs, sources, chartRuns] = await Promise.all([
    client.from("automation_runs").select("started_at, finished_at, summary").eq("job", "discover_content")
      .gte("started_at", since).order("started_at", { ascending: false }).limit(100),
    client.from("watch_import_sources").select("name, created_at").eq("is_active", true)
      .gte("created_at", "1970-01-01T00:00:00Z").order("name", { ascending: true }).limit(500),
    client.from("automation_runs").select("started_at, finished_at, summary").eq("job", "spotify_charts")
      .gte("started_at", since).order("started_at", { ascending: false }).limit(200),
  ]);
  if (runs.error || sources.error) throw new Error("database_error");
  const videoSources = (sources.data ?? []).flatMap((row) => {
    const { name, created_at: createdAt } = row as { name?: unknown; created_at?: unknown };
    return typeof name === "string" ? [{ name, createdAt: typeof createdAt === "string" ? createdAt : undefined }] : [];
  });
  const health = sourceHealth((runs.data ?? []) as HealthRun[], videoSources, now.getTime());
  // Spotify numbers start with Status > Charts; no runs yet means nothing to report.
  if (!chartRuns.error && chartRuns.data?.length) {
    health.push(chartsHealth(chartRuns.data as HealthRun[], now.getTime()));
    health.sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.area.localeCompare(b.area) || a.name.localeCompare(b.name));
  }
  return health;
}
