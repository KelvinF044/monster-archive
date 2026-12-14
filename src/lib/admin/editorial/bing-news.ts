import { parseFeed } from "./parse-feed.ts";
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
