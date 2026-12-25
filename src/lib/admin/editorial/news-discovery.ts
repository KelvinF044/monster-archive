import "server-only";
import { readObject } from "../news/model";
import type { AdminDatabase } from "../news/queries";
import { DEFAULT_BAND_FILTER, FEED_SCAN_LIMIT, matchesFeedTerm, parseDiscovery, type Discovery } from "./model";
import { getSource, insertCandidate, listSources, sourceFields } from "./repository";
import { billboardArticleUrl, isPressProvider, NEWS_PRESETS, normalizedHomepage, type NewsProvider, type PressProvider } from "./publishers";
import { parseBillboardArchive, parseHeraldArchive, parseTimesArchive, pressArchiveUrl } from "./press-archive";
import { readFeed, readPublicBytes } from "./read-feed";
import { readYgNews } from "./read-yg";
import { bingNewsUrl, isNewsSearch, parseBingNews, parseNewsSearch } from "./bing-news";
import { isOutletHomepage, type Outlet } from "./search-outlets";
import { likelyRepeats } from "../review/news-signals";

type Preset = Exclude<NewsProvider, "rss">;

async function presetSource(db: AdminDatabase, provider: Preset) {
  const preset = NEWS_PRESETS[provider];
  const find = async () => {
    const matches = (await listSources(db)).filter(source =>
      normalizedHomepage(source.homepage_url) === normalizedHomepage(preset.homepage_url) && source.source_kind === preset.source_kind);
    return matches.find(source => source.is_active) ?? matches[0];
  };
  const existing = await find();
  if (existing) return existing;
  const result = await db.from("editorial_sources").insert({ ...preset, is_active: true }).select(sourceFields).single();
  if (result.error?.code === "23505") return await find() ?? null;
  if (result.error) throw new Error("database_error");
  return result.data;
}

class XRequestError extends Error {
  constructor(readonly status: number) { super("X search unavailable"); }
}

async function readXAppearances(token: string): Promise<Discovery[]> {
  const url = new URL("https://api.x.com/2/tweets/search/recent");
  url.search = new URLSearchParams({
    query: "from:YGBABYMONSTER_ (performance OR stage OR concert OR festival OR interview OR 공연 OR 무대 OR 인터뷰) -is:retweet -is:reply",
    max_results: "10",
    "tweet.fields": "created_at,lang",
  }).toString();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new XRequestError(response.status);
  const result = readObject(await response.json());
  if (!result) throw new Error("Invalid X response");
  const posts = Array.isArray(result.data) ? result.data.slice(0, 10) : [];
  return posts.flatMap(value => {
    const post = readObject(value);
    if (!post || typeof post.id !== "string" || !/^\d{1,20}$/.test(post.id)) return [];
    // Keep references only. The editor supplies verified facts for a draft.
    const item = parseDiscovery({
      source_url: "https://x.com/YGBABYMONSTER_/status/" + post.id,
      original_title: "BABYMONSTER — public appearance reference on X",
      original_excerpt: "",
      original_language: typeof post.lang === "string" && /^[a-z]{2,3}$/i.test(post.lang) ? post.lang : "",
      source_published_at: typeof post.created_at === "string" ? post.created_at : "",
      external_id: "x:" + post.id,
    });
    return item ? [item] : [];
  });
}

/** Public RSS feeds used when a publisher's search API refuses the request. */
const PRESS_FALLBACK_FEEDS: Partial<Record<PressProvider, string>> = {
  "billboard-br": "https://billboard.com.br/feed/",
};

async function readBillboardViaBing() {
  const bytes = await readPublicBytes(bingNewsUrl(DEFAULT_BAND_FILTER, "billboard.com.br"), "application/rss+xml, application/xml, text/xml");
  const xml = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  return parseBingNews(xml, billboardArticleUrl)
    .filter(item => matchesFeedTerm(item, DEFAULT_BAND_FILTER))
    .map(item => ({ ...item, original_language: item.original_language || "pt-BR" }));
}

/** The registered source of a newsroom found by a search; created the first time. Null when an editor turned it off. */
async function outletSource(db: AdminDatabase, outlet: Outlet, sources: { id: string; homepage_url: string; source_kind: string; is_active: boolean }[]) {
  const known = sources.find(source => source.source_kind === "trusted_press" && isOutletHomepage(outlet, source.homepage_url));
  if (known) return known.is_active ? known.id : null;
  const { data, error } = await db.from("editorial_sources").insert({
    name: outlet.name, homepage_url: outlet.homepage, source_kind: "trusted_press", discovery_method: "manual", feed_url: null, is_active: true,
  }).select(sourceFields).single();
  if (error?.code === "23505") {
    // Another language search registered the same newsroom a moment ago.
    const again = (await listSources(db)).find(source => source.source_kind === "trusted_press" && isOutletHomepage(outlet, source.homepage_url));
    return again?.is_active ? again.id : null;
  }
  if (error) throw new Error("database_error");
  sources.push(data);
  return data.id as string;
}

/**
 * One language search. Newsrooms repeat the same press release, so an item
 * that tells a story already received this week is left out.
 */
async function readNewsSearch(db: AdminDatabase, feed: string) {
  const bytes = await readPublicBytes(feed, "application/rss+xml, application/xml, text/xml");
  const found = parseNewsSearch(new TextDecoder("utf-8", { fatal: true }).decode(bytes), feed);
  const owners = new Map<Discovery, string>();
  if (!found.length) return owners;

  const now = new Date().toISOString();
  const { data: recent, error } = await db.from("editorial_candidates").select("id, original_title, source_published_at, created_at")
    .eq("kind", "news").gte("created_at", new Date(Date.now() - 10 * 86_400_000).toISOString()).limit(500);
  if (error) throw new Error("database_error");
  const repeats = likelyRepeats([
    ...(recent ?? []) as { id: string; original_title: string; source_published_at: string | null; created_at: string }[],
    ...found.map(({ item }) => ({ id: item.canonical_url, original_title: item.original_title, source_published_at: item.source_published_at, created_at: now })),
  ]);

  const sources = await listSources(db);
  for (const { item, outlet } of found) {
    if (repeats[item.canonical_url]) continue;
    const owner = await outletSource(db, outlet, sources);
    if (owner) owners.set(item, owner);
  }
  return owners;
}

async function searchPressArchive(provider: PressProvider, page: number) {
  const url = pressArchiveUrl(provider, page);
  const isHerald = provider === "korea-herald";
  const bytes = await readPublicBytes(url, isHerald ? "text/html" : "application/json");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (isHerald) return parseHeraldArchive(text);
  const data: unknown = JSON.parse(text);
  return provider === "billboard-br" ? parseBillboardArchive(data) : parseTimesArchive(data);
}

export async function discoverNews(db: AdminDatabase, provider: NewsProvider, sourceId: string | null, page = 1) {
  const token = provider === "x" ? process.env.EDITORIAL_X_BEARER_TOKEN?.trim() : undefined;
  if (provider === "x" && !token) return { error: "x_setup", status: 503 } as const;
  const source = provider === "rss" && sourceId ? await getSource(db, sourceId)
    : provider !== "rss" ? await presetSource(db, provider) : null;
  if (!source?.is_active) return { error: "inactive_source", status: 409 } as const;

  let items: Discovery[], failures = 0;
  let owners: Map<Discovery, string> | undefined;
  let scope: "archive" | "feed" | undefined;
  try {
    if (provider === "yg") {
      const result = await readYgNews();
      items = result.items;
      failures = result.failures;
    } else if (provider === "x") {
      if (!token) return { error: "x_setup", status: 503 } as const;
      items = await readXAppearances(token);
    } else if (isPressProvider(provider)) {
      try {
        items = await searchPressArchive(provider, page);
        scope = "archive";
      } catch (error) {
        console.warn(`Press archive search failed for ${provider}:`, error instanceof Error ? error.message : error);
        const feed = NEWS_PRESETS[provider].feed_url ?? PRESS_FALLBACK_FEEDS[provider];
        if (page !== 1 || !feed) throw error;
        try {
          items = (await readFeed(feed)).filter(item => matchesFeedTerm(item, DEFAULT_BAND_FILTER));
        } catch (feedError) {
          // Report every failure: the search usually holds the real reason.
          const reason = (value: unknown) => value instanceof Error ? value.message : String(value);
          if (provider !== "billboard-br") throw new Error(`Search: ${reason(error)} · Feed: ${reason(feedError)}`);
          // The publisher blocks the server entirely: find its articles
          // through Bing News, which still links to the original pages.
          console.warn("Billboard Brasil feed failed, using Bing News:", reason(feedError));
          try {
            items = await readBillboardViaBing();
          } catch (bingError) {
            throw new Error(`Search: ${reason(error)} · Feed: ${reason(feedError)} · Bing: ${reason(bingError)}`);
          }
        }
        scope = "feed";
      }
    } else {
      if (source.discovery_method !== "rss" || !source.feed_url) return { error: "invalid_source", status: 400 } as const;
      if (isNewsSearch(source.feed_url)) {
        owners = await readNewsSearch(db, source.feed_url);
        items = [...owners.keys()];
      } else {
        items = (await readFeed(source.feed_url)).filter(item => matchesFeedTerm(item, DEFAULT_BAND_FILTER));
      }
      scope = "feed";
    }
  } catch (error) {
    if (error instanceof XRequestError) {
      if (error.status === 401 || error.status === 403) return { error: "x_access", status: 422 } as const;
      if (error.status === 402) return { error: "x_credits", status: 422 } as const;
      if (error.status === 429) return { error: "x_rate_limit", status: 429 } as const;
    }
    console.warn(`News source ${provider} could not be read:`, error instanceof Error ? error.message : error);
    const detail = error instanceof Error ? error.message.slice(0, 160) : "unexpected_error";
    return { error: provider === "x" ? "x_error" : "publisher_error", status: 422, detail } as const;
  }

  const current = await getSource(db, source.id);
  if (!current?.is_active || current.updated_at !== source.updated_at) return { error: "stale", status: 409 } as const;
  let added = 0, duplicates = 0;
  const batch = items.slice(0, FEED_SCAN_LIMIT);
  for (let offset = 0; offset < batch.length; offset += 5) {
    const outcomes = await Promise.allSettled(batch.slice(offset, offset + 5).map(item => insertCandidate(db, owners?.get(item) ?? source.id, "news", item)));
    for (const outcome of outcomes) {
      if (outcome.status === "rejected") failures++;
      else if (outcome.value === "added") added++;
      else duplicates++;
    }
  }
  const saved = await db.from("editorial_sources").update({ last_scanned_at: new Date().toISOString() })
    .eq("id", source.id).eq("updated_at", source.updated_at);
  if (saved.error) failures++;
  return { added, duplicates, matches: items.length, truncated: items.length > FEED_SCAN_LIMIT, failures, ...(scope ? { scope } : {}) };
}
