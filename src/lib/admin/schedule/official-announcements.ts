import { SBS_HOMEPAGE } from "./source-config.ts";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { canonicalSourceUrl, readObject, slugify } from "../news/model.ts";
import { blankEvent, localTimeCandidates, parseEvent, validDate, validTimezone, type EventFields } from "./model.ts";

const group = /\bBABY[\s-]*MONSTER\b|베이비\s*몬스터|ベイビー?\s*モンスター/i;
export function mentionsGroup(text: string) {
  return group.test(text.normalize("NFKC"));
}
const officialSbsShows = /\bSBS\b|가요대전|인기가요|영스트리트|컬투쇼|파워FM|런닝맨/i;
const appearance = /라인업|출연|출격|공연|녹화|방송|스페셜\s*무대|出演|登場|放送|番組|lineup|perform|appearance|broadcast|interview|programa|entrevista|apresenta|transmis|émission|diffusion|émis/i;


export function sameOfficialHost(page: string, homepage: string) {
  const url = canonicalSourceUrl(page);
  const home = canonicalSourceUrl(homepage);
  if (!url || !home) return false;
  const target = new URL(url);
  const domain = new URL(home).hostname.replace(/^www\./, "");
  return target.protocol === "https:" && (target.hostname === domain || target.hostname.endsWith("." + domain));
}

function records(value: unknown, depth = 0): Record<string, unknown>[] {
  if (depth >= 6) return [];
  if (Array.isArray(value)) return value.slice(0, 150).flatMap(item => records(item, depth + 1));
  const node = readObject(value);
  return node ? [node, ...records(node["@graph"], depth + 1), ...records(node.subEvent, depth + 1), ...records(node.itemListElement, depth + 1), ...records(node.item, depth + 1)] : [];
}

function schemaText(value: unknown) {
  if (typeof value === "string") return value.trim();
  const item = readObject(value);
  return typeof item?.name === "string" ? item.name.trim() : "";
}

function schemaName(value: unknown) {
  return Array.isArray(value) ? value.map(schemaText).join(", ") : schemaText(value);
}

export function readAnnouncementTitle(html: string) {
  const $ = load(html);
  return ($('meta[property="og:title"]').attr("content") || $("h1").first().text() || $("title").text()).trim().slice(0, 160);
}

export function announcementReference(url: string, title: string): EventFields {
  return { ...blankEvent(),
    slug: "babymonster-announcement-" + createHash("sha256").update(url).digest("hex").slice(0, 16),
    title_en: title || "BABYMONSTER",
    official_event_url: url,
  };
}

export function likelyAppearance(value: string) {
  return mentionsGroup(value) && appearance.test(value);
}

export function parseStructuredAnnouncements(html: string, url: string): EventFields[] {
  const $ = load(html);
  const nodes = $('script[type="application/ld+json"]').slice(0, 30).toArray().flatMap(script => {
    try { return records(JSON.parse($(script).text())); } catch { return []; }
  });

  return nodes.flatMap(item => {
    const types = Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]];
    const name = schemaText(item.name).slice(0, 150);
    if (!types.some(type => typeof type === "string" && /Event$/.test(type)) || !name ||
        !mentionsGroup(name + " " + schemaName(item.performer) + " " + schemaName(item.actor)) ||
        /Cancelled|Postponed/.test(String(item.eventStatus))) return [];
    const raw = typeof item.startDate === "string" ? item.startDate : "";
    const date = raw.slice(0, 10);
    if (!validDate(date)) return [];
    const location = readObject(item.location);
    const address = readObject(location?.address);
    const country = schemaText(address?.addressCountry);
    const explicitZone = typeof item.scheduleTimezone === "string" ? item.scheduleTimezone : "";
    const localZone = /^(?:KR|South Korea|Republic of Korea|대한민국)$/i.test(country) ? "Asia/Seoul"
      : /^(?:JP|Japan|日本)$/i.test(country) ? "Asia/Tokyo" : "";
    const zone = validTimezone(explicitZone) ? explicitZone : localZone;
    const clock = raw.slice(11, 19);
    const hasOffset = /(?:Z|[+-]\d\d:\d\d)$/.test(raw);
    const choices = zone ? localTimeCandidates(date, clock, zone) : [];
    const instant = hasOffset && Number.isFinite(Date.parse(raw)) ? new Date(raw).toISOString() : "";
    const found = choices.indexOf(instant);
    const timed = found !== -1 || (!hasOffset && choices.length === 1);
    const event: EventFields = {
      ...blankEvent(), starts_on: date, timezone: zone,
      time_kind: timed ? "timed" : "time_tba",
      start_time: timed ? clock : "",
      start_occurrence: timed && choices.length > 1 ? found === 0 ? "earlier" : "later" : "",
      slug: slugify(`babymonster-${name.slice(0, 85)}-${date}`),
      title_pt: name, title_en: name,
      summary_pt: `Participação do BABYMONSTER em ${name}, conforme o anúncio da fonte oficial.`,
      summary_en: `BABYMONSTER's appearance at ${name}, according to the official announcement.`,
      category: types.includes("BroadcastEvent") ? "broadcast" : types.includes("MusicEvent") ? "concert" : "other",
      location: schemaText(address?.addressLocality).slice(0, 200),
      venue_name: schemaText(location).slice(0, 200), official_event_url: url,
    };
    return parseEvent(event).ok ? [event] : [];
  });
}

export function sbsSearchUrls(payload: unknown, windowStart: string) {
  const data = readObject(payload);
  if (!Array.isArray(data?.news_sbs)) throw new Error("Unexpected SBS search response");
  return data.news_sbs.flatMap(candidate => {
    const item = readObject(candidate);
    const title = String(item?.TITLE ?? "").replace(/<[^>]+>/g, "");
    const excerpt = String(item?.REDUCE_CONTENTS ?? "").replace(/<[^>]+>/g, "");
    if (!item || typeof item.DOCID !== "string" || !/^N\d{10}$/.test(item.DOCID) ||
        String(item.DATE ?? "").replace(/\D/g, "").slice(0, 8) < windowStart.replaceAll("-", "") ||
        !officialSbsShows.test(title) || !appearance.test(title + " " + excerpt) || !group.test(title + " " + excerpt)) return [];
    return [`${SBS_HOMEPAGE}amp/news.amp?news_id=${item.DOCID}`];
  }).slice(0, 8);
}

export function parseSbsAnnouncement(html: string, url: string): EventFields[] {
  const structured = parseStructuredAnnouncements(html, url);
  if (structured.length) return structured;
  const $ = load(html);
  const title = $('meta[property="og:title"]').attr("content")?.trim() || $("h1").first().text().trim();
  const paragraphs = $("p.change").toArray().map(text => $(text).text().replace(/\s+/g, " ").trim()).filter(Boolean);
  const body = paragraphs.join(" ");
  if (!officialSbsShows.test(title) || !group.test(body) || !appearance.test(body)) return [];

  const festival = /\b(20\d\d)\s*SBS\s*가요대전(\s+Summer)?/i.exec(body);
  const confirmed = paragraphs.flatMap(text => {
    const day = /(\d{1,2})월\s*(\d{1,2})일.{0,30}?\bDAY\s*\d+/i.exec(text);
    if (!festival || !day || !group.test(text)) return [];
    const date = `${festival[1]}-${day[1].padStart(2,"0")}-${day[2].padStart(2,"0")}`;
    if (!validDate(date)) return [];
    const name = `${festival[1]} SBS Gayo Daejeon${festival[2] ? " Summer" : ""}`;
    return [{
      ...blankEvent(), slug: slugify(`babymonster-sbs-gayo-daejeon-${date}`), category: "festival" as const,
      title_pt: `BABYMONSTER no ${name}`, title_en: `BABYMONSTER at ${name}`,
      summary_pt: `A SBS incluiu o BABYMONSTER na programação de ${name}.`,
      summary_en: `SBS announced BABYMONSTER in the lineup for ${name}.`,
      starts_on: date, timezone: "Asia/Seoul", official_event_url: url,
      location: /일산\s+킨텍스/.test(body) ? "Ilsan" : "", venue_name: /\bKINTEX\b|킨텍스/.test(body) ? "KINTEX" : "",
    }];
  });
  if (confirmed.length) return confirmed;

  // Prose without a verified performance day stays editable and cannot be
  // imported with dated events in a batch.
  if (!paragraphs.some(text => /\d{1,2}월\s*\d{1,2}일/.test(text) && /예정|출연한다|출격한다|개최된다|펼쳐진다/.test(text))) return [];
  return [announcementReference(url, title)];
}
