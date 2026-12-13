import "server-only";

import type { ServiceDatabase } from "@/lib/supabase/service";

export type TrafficReport = {
  day: string;
  pageviews: number;
  visitors: number;
  sessions: number;
  bounce_sessions: number;
  new_visitors: number;
  logged_in: number;
  installed: number;
  signups: number;
  devices: Record<string, number>;
  locales: Record<string, number>;
  top_pages: { path: string; views: number }[];
  countries: { country: string; visitors: number }[];
  referrers: { host: string; visitors: number }[];
  hours: Record<string, number>;
};

export type Traffic = { report: TrafficReport; previous: TrafficReport | null; lastWeek: TrafficReport | null };

/** Yesterday's date in Brasília (YYYY-MM-DD). */
export function yesterdayInBrasilia(now = new Date()) {
  const today = now.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const [year, month, date] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date - 1)).toISOString().slice(0, 10);
}

function shift(day: string, days: number) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}

/**
 * D-1 traffic for the daily e-mail, with the day before and the same weekday last week
 * for comparison. Returns null when the counter is not set up yet (or fails): the e-mail goes out without it.
 */
export async function loadTraffic(db: ServiceDatabase, now = new Date()): Promise<Traffic | null> {
  const day = yesterdayInBrasilia(now);
  const { data, error } = await db.rpc("site_traffic_report", { p_day: day });
  if (error || !data) {
    if (error) console.error("Traffic report failed:", error.message);
    return null;
  }
  const { data: past } = await db.from("site_traffic_daily").select("day, report").in("day", [shift(day, -1), shift(day, -7)]);
  const find = (target: string) => ((past ?? []) as { day: string; report: TrafficReport }[]).find((row) => row.day === target)?.report ?? null;
  return { report: data as TrafficReport, previous: find(shift(day, -1)), lastWeek: find(shift(day, -7)) };
}
