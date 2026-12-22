import { parseFeed } from "./parse-feed.ts";
import { outletFor, type Outlet } from "./search-outlets.ts";
import { titleIsAboutGroup } from "../review/news-signals.ts";
import type { Discovery } from "./model.ts";

/**
 * Bing News RSS search restricted to one publisher. Used when the publisher
 * itself refuses requests from the server (Billboard Brasil answers 403 to
 * Vercel since 2026-12-10) but still indexes its articles on Bing.
 */
export function bingNewsUrl(query: string, site: string) {
  const params = new URLSearchParams({ q: `${query} site:${site}`, format: "rss", setlang: "pt-BR", qft: "sortbydate=\"1\"" });
  return "https://www.bing.com/news/search?" + params;
}

const decodeXml = (value: string) => value
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'");

/** The publisher URL hidden in a Bing click-tracking link, or null. */
export function bingTarget(link: string) {
  try {
    const url = new URL(decodeXml(link.trim()));
    if (!/(^|\.)bing\.com$/i.test(url.hostname)) return null;
    return url.searchParams.get("url");
  } catch {
    return null;
  }
}

/**
 * Parses a Bing News RSS answer and keeps only items whose real link passes
 * `accept` (which also normalizes it, e.g. to the publisher's canonical URL).
 */
export function parseBingNews(xml: string, accept: (url: string) => string | null): Discovery[] {
  // Swap each click-tracking link for the publisher URL before parsing, so
  // the generic feed parser sees ordinary article links.
  const rewritten = xml.replace(/<link>([^<]*)<\/link>/gi, (whole, link: string) => {
    const target = bingTarget(link);
    const accepted = target ? accept(target) : null;
    return accepted ? `<link>${accepted.replace(/&/g, "&amp;")}</link>` : "<link></link>";
  });
  return parseFeed(rewritten, "https://www.bing.com/").filter((item) => accept(item.source_url) !== null);
}

/** A registered source that is a news search (one per language) instead of a publisher's own feed. */
export function isNewsSearch(feed: string) {
  try {
    const url = new URL(feed);
    return /^(www\.)?bing\.com$/i.test(url.hostname) && url.pathname === "/news/search";
  } catch {
    return false;
  }
}

/** A Japanese or Korean search also finds English editions, so the title's own letters decide. */
function titleLanguage(title: string, searched: string) {
  if (/\p{Script=Hangul}/u.test(title)) return "ko";
  if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(title)) return "ja";
  if (/\p{Script=Han}/u.test(title)) return searched || null;
  return "en";
}

/** Searches also return old articles; only recent ones are news. */
export const SEARCH_MAX_AGE_DAYS = 14;

/**
 * Items of a language search worth reviewing: from a newsroom on the list,
 * published recently and with the group or a member in the title.
 */
export function parseNewsSearch(xml: string, feed: string, now = new Date()): { item: Discovery; outlet: Outlet }[] {
  const labels = new Map<string, string>();
  for (const [block] of xml.matchAll(/<item>[\s\S]*?<\/item>/gi)) {
    const target = bingTarget(/<link>([^<]*)<\/link>/i.exec(block)?.[1] ?? "");
    const label = /<News:Source>([^<]*)<\/News:Source>/i.exec(block)?.[1];
    if (target && label && URL.canParse(target)) labels.set(new URL(target).href, decodeXml(label));
  }
  const accept = (url: string) => {
    if (!URL.canParse(url)) return null;
    const { href } = new URL(url);
    return outletFor(href, labels.get(href)) ? href : null;
  };
  const oldest = now.getTime() - SEARCH_MAX_AGE_DAYS * 86_400_000;
  const language = new URL(feed).searchParams.get("setlang") ?? "";
  return parseBingNews(xml, accept).flatMap((item) => {
    const outlet = outletFor(item.source_url, labels.get(item.source_url));
    const published = item.source_published_at ? Date.parse(item.source_published_at) : 0;
    if (!outlet || published < oldest || !titleIsAboutGroup(item.original_title)) return [];
    return [{ item: { ...item, external_id: null, original_language: titleLanguage(item.original_title, language) }, outlet }];
  });
}
