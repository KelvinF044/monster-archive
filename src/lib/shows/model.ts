/** Show guides: shapes, setlist lines, song links and form checks. No server code here (tests import it directly). */

import { isBeta } from "../i18n/config.ts";
import type { Translate } from "../i18n/translate.ts";

export type Bilingual = { pt: string; en: string };
export type GuideTone = "info" | "yes" | "no";
export type GuideSource = { name: string; url: string };
export type GuideSection = { icon: string; tone: GuideTone; titlePt: string; titleEn: string; items: Bilingual[]; sources: GuideSource[] };

export type GuideDate = {
  eventId: string;
  eventSlug: string;
  startsOn: string;
  setlist: string[];
  setlistSourceUrl: string | null;
};

export type ShowGuide = {
  id: string;
  slug: string;
  titlePt: string;
  titleEn: string;
  introPt: string | null;
  introEn: string | null;
  venueName: string;
  address: string;
  doorsTime: string | null;
  showTime: string | null;
  timezone: string;
  sections: GuideSection[];
  checklist: Bilingual[];
  tourSongs: string[];
  tourSongsNotePt: string | null;
  tourSongsNoteEn: string | null;
  tourSongsSourceUrl: string | null;
  checkedOn: string;
  published: boolean;
  dates: GuideDate[];
};

export type SetlistLine = { kind: "heading"; pt: string; en: string } | { kind: "song"; number: number; title: string; member: string | null };

/** "WE GO UP" is a song, "Havana | RORA" a solo, "# Encore" a block title and "# Depois | After" a title in both languages. */
export function parseSetlist(lines: string[]): SetlistLine[] {
  let number = 0;
  return lines.flatMap((raw): SetlistLine[] => {
    const line = raw.trim();
    if (!line) return [];
    if (line.startsWith("#")) {
      const [pt, en] = line.replace(/^#+/, "").split("|").map((part) => part.trim());
      return pt ? [{ kind: "heading", pt, en: en || pt }] : [];
    }
    const [title, member] = line.split("|").map((part) => part.trim());
    if (!title) return [];
    number += 1;
    return [{ kind: "song", number, title, member: member || null }];
  });
}

const songKey = (title: string) => title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "");

/** Song name written between quotes in a video title: "BABYMONSTER - '춤 (CHOOM)' M/V" gives "choom". */
function videoSong(title: string): string | null {
  const quoted = title.match(/['‘’"“]([^'‘’"“”]+)['‘’"”]/)?.[1];
  return quoted ? songKey(quoted) || null : null;
}

export type SongVideo = { title: string; href: string };

/** Links each song (never the solos, which are covers) to its video on the site: the MV first, then the performance video. */
export function songVideos(lines: string[], videos: SongVideo[]): Record<string, string> {
  const rank = (title: string) => (/\bM\/V\b/i.test(title) ? 0 : /performance video$/i.test(title.trim()) ? 1 : 2);
  const best = new Map<string, { rank: number; href: string }>();
  for (const video of videos) {
    const key = videoSong(video.title);
    const score = rank(video.title);
    if (!key || score === 2) continue;
    const current = best.get(key);
    if (!current || score < current.rank) best.set(key, { rank: score, href: video.href });
  }
  const links: Record<string, string> = {};
  for (const line of parseSetlist(lines)) {
    if (line.kind !== "song" || line.member) continue;
    const found = best.get(songKey(line.title.replace(/\((?:remix|encore|acoustic)[^)]*\)/i, "")));
    if (found) links[line.title] = found.href;
  }
  return links;
}

/** Days from today (at the venue) until the date; negative after it. */
export function daysUntil(date: string, timezone: string, now: Date): number {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
}

/** The next show of the guide, or null when all of them have passed. */
export function nextDate(guide: Pick<ShowGuide, "dates" | "timezone">, now: Date): { date: GuideDate; days: number } | null {
  for (const date of guide.dates) {
    const days = daysUntil(date.startsOn, guide.timezone, now);
    if (days >= 0) return { date, days };
  }
  return null;
}

/** The card shows from `before` days ahead until `after` days past the last show (that is when the setlist matters). */
export function guideIsCurrent(guide: Pick<ShowGuide, "dates" | "timezone">, now: Date, before: number, after = 10): boolean {
  if (!guide.dates.length) return false;
  const days = guide.dates.map((date) => daysUntil(date.startsOn, guide.timezone, now));
  return Math.min(...days) <= before && Math.max(...days) >= -after;
}

/** "17:30" becomes "17h30" in Portuguese and "5:30 PM" in English. Korean and Japanese read the 24-hour clock. */
export function clock(time: string, t: Translate): string {
  const [hours, minutes] = time.split(":").map(Number);
  if (t.pt) return minutes ? `${hours}h${String(minutes).padStart(2, "0")}` : `${hours}h`;
  if (isBeta(t.lang)) return `${hours}:${String(minutes).padStart(2, "0")}`;
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

export const mapsUrl = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
export const wazeUrl = (place: string) => `https://waze.com/ul?q=${encodeURIComponent(place)}&navigate=yes`;

// ---------- Admin form (plain text areas, one item per line) ----------

export type SectionForm = { icon: string; tone: GuideTone; titlePt: string; titleEn: string; itemsPt: string; itemsEn: string; sources: string };

const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);
export const toLines = lines;

export function sectionToForm(section: GuideSection): SectionForm {
  return {
    icon: section.icon, tone: section.tone, titlePt: section.titlePt, titleEn: section.titleEn,
    itemsPt: section.items.map((item) => item.pt).join("\n"),
    itemsEn: section.items.map((item) => item.en).join("\n"),
    sources: section.sources.map((source) => `${source.name} | ${source.url}`).join("\n"),
  };
}

/** Pairs the Portuguese and English lines. Null when one language has more lines than the other. */
export function pairLines(pt: string, en: string): Bilingual[] | null {
  const left = lines(pt);
  const right = lines(en);
  return left.length === right.length ? left.map((text, index) => ({ pt: text, en: right[index] })) : null;
}

export const isHttps = (value: string) => value.length <= 600 && /^https:\/\/\S{4,}$/.test(value);

export function readSources(text: string): GuideSource[] | null {
  const sources = lines(text).map((line) => {
    const split = line.lastIndexOf("|");
    return { name: line.slice(0, Math.max(split, 0)).trim(), url: line.slice(split + 1).trim() };
  });
  return sources.every((source) => source.name && source.name.length <= 80 && isHttps(source.url)) ? sources : null;
}

/** Section as typed in the form. Null when something is missing, so nothing is published in one language only. */
export function readSection(form: SectionForm): GuideSection | null {
  const items = pairLines(form.itemsPt, form.itemsEn);
  const sources = readSources(form.sources);
  const titlePt = form.titlePt.trim();
  const titleEn = form.titleEn.trim();
  if (!items?.length || items.length > 30 || !sources?.length || !titlePt || !titleEn) return null;
  if (titlePt.length > 80 || titleEn.length > 80 || items.some((item) => item.pt.length > 400 || item.en.length > 400)) return null;
  return { icon: form.icon.trim().slice(0, 8) || "📌", tone: form.tone === "yes" || form.tone === "no" ? form.tone : "info", titlePt, titleEn, items, sources };
}
