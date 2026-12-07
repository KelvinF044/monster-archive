import "server-only";

import { readFeed, readPublicBytes } from "../editorial/read-feed";
import { canonicalSourceUrl } from "../news/model";
import type { AdminDatabase } from "../news/queries";
import { compareDiscoveredDates, EVENT_SOURCE_URLS, type EventDiscoveryResult, type EventProvider } from "./discovery";
import { isOfficialSourceKind, type EventFields } from "./model";
import { parseChoomSchedule, parseCoachellaAnnouncement } from "./parse-discovered-events";
import { announcementReference, likelyAppearance, parseSbsAnnouncement, parseStructuredAnnouncements, readAnnouncementTitle, sameOfficialHost, sbsSearchUrls } from "./official-announcements";
import { FUJI_SOURCE, SBS_SOURCE, YG_JAPAN_SOURCE } from "./source-config";
import { fujiScheduleDays, parseFujiSchedule } from "./fuji-schedule";
import { parseYgJapanSchedule, ygJapanScheduleMonths } from "./yg-japan-schedule";
import { calendarDay, parseYgSchedule, ygScheduleMonths } from "./yg-schedule";

type Discovery = { events: EventFields[]; incomplete: boolean; sourceId?: string };
type Options = { sourceId?: string; url?: string; past?: boolean };


async function readText(url: string) {
  return new TextDecoder("utf-8", { fatal: true }).decode(await readPublicBytes(url, "text/html"));
}

function collected(results: PromiseSettledResult<EventFields[]>[]): Discovery {
  const served = results.filter(result => result.status === "fulfilled");
  if (results.length && !served.length) throw new Error("Official sources unavailable");
  return { events: served.flatMap(result => result.value), incomplete: served.length < results.length };
}

async function readSbs(now: Date): Promise<Discovery> {
  const search = new URL("https://searchapi.news.sbs.co.kr/search/news");
  search.search = new URLSearchParams({ query: "베이비몬스터", collection: "news_sbs", offset: "0", limit: "35" }).toString();
  const urls = sbsSearchUrls(JSON.parse((await readPublicBytes(search.href, "application/json", 2 * 1024 * 1024)).toString("utf8")),
    calendarDay(new Date(now.getTime() - 120 * 86400000), "Asia/Seoul"));
  return collected(await Promise.allSettled(urls.map(async url => parseSbsAnnouncement(await readText(url), url))));
}

function parseSbsOrStructured(html: string, url: string) {
  return sameOfficialHost(url, SBS_SOURCE.homepage_url) ? parseSbsAnnouncement(html,url) : parseStructuredAnnouncements(html,url);
}

async function readRegistered(db: AdminDatabase, options: Options): Promise<Discovery> {
  const { data, error } = await db.from("editorial_sources").select("id,homepage_url,feed_url,source_kind,is_active").eq("id", options.sourceId).maybeSingle();
  if (error || !data?.is_active || !isOfficialSourceKind(data.source_kind)) throw new Error("Invalid official source");
  if (options.url) {
    if (!sameOfficialHost(options.url, data.homepage_url)) throw new Error("Announcement must belong to the registered source");
    const url = canonicalSourceUrl(options.url)!;
    const html = await readText(url);
    const events = parseSbsOrStructured(html, url);
    if (events.length) return { events, incomplete: false, sourceId: data.id };
    // An editor supplied this URL explicitly. Preserve it even when the
    // announcement has no structured event fields for automatic review.
    return {
      events: [announcementReference(url, readAnnouncementTitle(html))],
      incomplete: false, sourceId: data.id,
    };
  }

  if (!data.feed_url) {
    const url = canonicalSourceUrl(data.homepage_url);
    if (!url || !sameOfficialHost(url, data.homepage_url)) throw new Error("Invalid official schedule URL");
    return { events: parseSbsOrStructured(await readText(url), url), incomplete: false, sourceId: data.id };
  }
  const items = await readFeed(data.feed_url);
  const related = items.filter(item => likelyAppearance(item.original_title + " " + (item.original_excerpt ?? "")) && sameOfficialHost(item.source_url, data.homepage_url)).slice(0, 8);
  const result = collected(await Promise.allSettled(related.map(async item => {
    const url = item.source_url;
    const events = parseSbsOrStructured(await readText(url), url);
    return events.length ? events : [announcementReference(url, item.original_title)];
  })));
  return { ...result, sourceId: data.id };
}

async function readSource(db: AdminDatabase, provider: EventProvider, now: Date, options: Options): Promise<Discovery> {
  if (provider === "official") return readRegistered(db, options);
  if (provider === "sbs") return readSbs(now);
  if (provider === "fuji-tv") {
    return collected(await Promise.allSettled(fujiScheduleDays(now, options.past).map(async ({ date, url }) => {
      const bytes = await readPublicBytes(url, "application/json, text/javascript, application/javascript");
      return parseFujiSchedule(JSON.parse(bytes.toString("utf8")), date);
    })));
  }
  if (provider === "yg-japan") {
    const months = ygJapanScheduleMonths(now, options.past ? -6 : 0, options.past ? 7 : 3);
    return collected(await Promise.allSettled(months.map(async ({ period, url }) =>
      parseYgJapanSchedule(await readText(url), period))));
  }
  if (provider !== "yg-schedule") {
    const html = await readText(EVENT_SOURCE_URLS[provider]);
    const events = provider === "choom" ? parseChoomSchedule(html) : parseCoachellaAnnouncement(html);
    if (!events.length) throw new Error("Unrecognized source");
    return { events, incomplete: false };
  }

  return collected(await Promise.allSettled(ygScheduleMonths(now, options.past ? -6 : 0, options.past ? 7 : 3).map(async ({ period, url }) => {
    const bytes = await readPublicBytes(url, "application/json");
    return parseYgSchedule(JSON.parse(bytes.toString("utf8")), period);
  })));
}

export async function discoverEvents(db: AdminDatabase, provider: EventProvider, now = new Date(), options: Options = {}): Promise<EventDiscoveryResult | null> {
  let discovered;
  try {
    discovered = await readSource(db, provider, now, options);
  } catch {
    return null;
  }

  const { events, incomplete, sourceId } = discovered;
  const oldest = new Date(now);
  const day = oldest.getUTCDate();
  oldest.setUTCDate(1);
  oldest.setUTCMonth(oldest.getUTCMonth() - 6);
  const lastDay = new Date(Date.UTC(oldest.getUTCFullYear(), oldest.getUTCMonth() + 1, 0)).getUTCDate();
  oldest.setUTCDate(Math.min(day,lastDay));
  const upcoming = [...new Map(events.filter(event => {
    const zone=event.timezone||"UTC";
    const today=calendarDay(now,zone);
    return options.past ? event.starts_on>=calendarDay(oldest,zone)&&event.starts_on<today : !event.starts_on||event.starts_on>=today;
  })
    .map(event => [event.slug, event])).values()]
    .sort((a, b) => compareDiscoveredDates(a, b, Boolean(options.past)));

  if (!upcoming.length) return { suggestions: [], incomplete };

  const [matchingSlugs, matchingSources] = await Promise.all([
    db.from("agenda_events").select("id,slug").in("slug", upcoming.map(event => event.slug)),
    db.from("agenda_events").select("id,starts_on,location,official_event_url,title_en,title_pt")
      .in("official_event_url", [...new Set(upcoming.map(event => event.official_event_url))]).order("id"),
  ]);
  if (matchingSlugs.error || matchingSources.error) throw new Error("database_error");

  function existingId(fields: EventFields) {
    const row = matchingSlugs.data?.find(event => event.slug === fields.slug);
    // A shared calendar URL supports several unrelated events on one date.
    if (row || provider === "yg-schedule") return row?.id ?? null;
    return matchingSources.data?.find(event => {
      if (event.official_event_url !== fields.official_event_url || event.starts_on !== (fields.starts_on || null)) return false;
      if (provider === "yg-japan") return true;
      return (event.location ?? "").trim().toLowerCase() === fields.location.toLowerCase()
        && (provider === "choom" || provider === "coachella"
          || Boolean(fields.title_en && event.title_en === fields.title_en)
          || Boolean(fields.title_pt && event.title_pt === fields.title_pt));
    })?.id ?? null;
  }

  const builtInSource = provider === "sbs" ? SBS_SOURCE : provider === "yg-japan" ? YG_JAPAN_SOURCE
    : provider === "fuji-tv" ? FUJI_SOURCE : null;
  const registered = builtInSource
    ? await db.from("editorial_sources").select("id").eq("is_active", true)
      .eq("source_kind", builtInSource.source_kind).eq("homepage_url", builtInSource.homepage_url)
      .order("created_at").limit(1).maybeSingle()
    : null;
  if (registered?.error) throw new Error("database_error");
  return { suggestions: upcoming.map(fields => ({ fields, existingId: existingId(fields), sourceId: sourceId ?? registered?.data?.id })), incomplete };
}
