import "server-only";

import { createClient } from "@supabase/supabase-js";

import previewVideos from "./preview-videos.json";

type VideoFormat = "mv" | "performance";
type Comparison = "match" | "different" | "unknown" | "earlier" | "later";

export type VideoOption = {
  slug: string;
  title: string;
  format: VideoFormat;
  youtubeId: string;
};

export type ArchiveVideo = VideoOption & {
  era: string;
  release: string | null;
  year: number;
  /** Official publication date (YYYY-MM-DD), when the archive has it. */
  published?: string | null;
  /** Position of the era in the archive's era order (Admin > Eras), when known. */
  eraRank?: number | null;
};

/** Era name (upper case) -> display order, as curated in the archive. */
export type EraOrder = Map<string, number>;

export type Guess = {
  video: ArchiveVideo;
  format: Comparison;
  era: Comparison;
  release: Comparison;
  year: Comparison;
  watchUrl: string | null;
};

export type PreviousVideo = { title: string; watchUrl: string; youtubeId: string };

type ScheduledRound = {
  play_date: string;
  video_slug: string;
  hints_pt_br: string[];
  hints_en: string[];
};

export type RoundProgress = { guesses: Guess[]; hints: { "pt-BR": string; en: string }[] };

// Starting sample, kept so rounds scheduled with it keep working. The live
// catalog (published MVs and stages/performances with an Era) is added on top.
const sample: ArchiveVideo[] = previewVideos.map((video) => ({
  ...video,
  format: video.format === "mv" ? "mv" : "performance",
}));
let videos: ArchiveVideo[] = sample;
let catalogLoadedAt = 0;
let catalogLoading: Promise<void> | null = null;

type CatalogRow = {
  slug: string;
  title: string;
  youtube_video_id: string | null;
  published_at: string | null;
  era: { name: string; release: { name: string } | null } | null;
  collections: { collection: { slug: string } | null }[] | null;
};

async function loadCatalog() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;
  const db = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data, error } = await db
    .from("watch_videos")
    .select("slug, title, youtube_video_id, published_at, era:watch_eras(name, release:watch_releases(name)), collections:watch_video_collections(collection:watch_collections(slug))")
    .eq("status", "published")
    .not("era_id", "is", null)
    .not("published_at", "is", null)
    .limit(2000);
  if (error) {
    console.error("Daily Archive catalog could not be read:", error.code);
    return;
  }

  const live = new Map<string, ArchiveVideo>();
  for (const row of (data ?? []) as unknown as CatalogRow[]) {
    const slugs = new Set((row.collections ?? []).map((item) => item.collection?.slug));
    // Only the official MV collection counts as MV; stages and performances are the other format.
    const format: VideoFormat | null = slugs.has("music-videos") ? "mv" : slugs.has("music-show-stages") ? "performance" : null;
    if (!format || !row.youtube_video_id || !row.era?.name || !row.published_at) continue;
    live.set(row.slug, {
      slug: row.slug,
      title: row.title,
      format,
      youtubeId: row.youtube_video_id,
      era: row.era.name,
      release: row.era.release?.name ?? null,
      year: Number(row.published_at.slice(0, 4)),
      published: row.published_at.slice(0, 10),
    });
  }

  const merged = new Map(sample.map((video) => [video.slug, video]));
  for (const [slug, video] of live) merged.set(slug, video);
  videos = [...merged.values()].sort((a, b) => a.title.localeCompare(b.title));
}

/** Loads the live catalog once per hour per server instance. Falls back to the sample. */
export async function ensureCatalog(): Promise<ArchiveVideo[]> {
  if (Date.now() - catalogLoadedAt > 3_600_000) {
    catalogLoading ??= loadCatalog()
      .catch(() => undefined)
      .finally(() => {
        catalogLoadedAt = Date.now();
        catalogLoading = null;
      });
    await catalogLoading;
  }
  return videos;
}
export const progressCookie = "monster-daily-archive";
export const archivePath = "/games/daily-archive";

export function getVideoOptions(): VideoOption[] {
  return videos.map(({ slug, title, format, youtubeId }) => ({ slug, title, format, youtubeId }));
}

function getWatchUrl(video: ArchiveVideo) {
  const collection = video.format === "mv" ? "music-videos" : "music-show-stages";
  return `/watch/${collection}/${video.slug}`;
}

export function getPreviousVideo(round: ScheduledRound | undefined): PreviousVideo | null {
  const video = videos.find(({ slug }) => slug === round?.video_slug);
  return video ? { title: video.title, watchUrl: getWatchUrl(video), youtubeId: video.youtubeId } : null;
}

function scheduleClient() {
  const url = process.env.DAILY_ARCHIVE_SUPABASE_URL;
  const key = process.env.DAILY_ARCHIVE_SUPABASE_PUBLISHABLE_KEY;
  const readKey = process.env.DAILY_ARCHIVE_READ_KEY;
  if (!url || !key || !readKey) return null;

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { "x-daily-archive-key": readKey } },
  });
}

/** Days before `day` that had a round, newest first (the database only shows past and current rounds). */
export async function getPastDays(day: string, limit = 21): Promise<string[]> {
  await ensureCatalog();
  const supabase = scheduleClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("daily_archive_rounds")
    .select("play_date, video_slug")
    .lt("play_date", day)
    .order("play_date", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("Daily Archive past days could not be read:", error.code);
    return [];
  }
  return (data ?? []).filter(({ video_slug }) => isVideoOption(video_slug)).map(({ play_date }) => play_date);
}

export function getVideoTitle(slug: string | null | undefined) {
  return videos.find((video) => video.slug === slug)?.title ?? null;
}

export function isPlayableDay(value: unknown, today: string): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value >= today) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function getScheduledRounds(dates: string[]): Promise<ScheduledRound[]> {
  await ensureCatalog();
  const supabase = scheduleClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("daily_archive_rounds")
    .select("play_date, video_slug, hints_pt_br, hints_en")
    .in("play_date", dates);

  if (error) {
    console.error("Daily Archive schedule could not be read:", error.code);
    return [];
  }

  return (data ?? []).filter(({ video_slug }) => isVideoOption(video_slug));
}

export function isVideoOption(slug: string) {
  return videos.some((video) => video.slug === slug);
}

export function readSavedSlugs(value: string | undefined, day: string): string[] {
  if (!value) return [];

  try {
    const saved = JSON.parse(value);
    if (saved?.day !== day || !Array.isArray(saved.slugs)) return [];
    const slugs = saved.slugs.slice(0, videos.length).filter(
      (slug: unknown): slug is string => typeof slug === "string" && isVideoOption(slug),
    );
    return [...new Set<string>(slugs)];
  } catch {
    return [];
  }
}

let eraOrderCache: { at: number; value: Promise<EraOrder> } | null = null;

/** Reads the archive's era order. Unknown eras simply get no direction arrow. */
export function getEraOrder(): Promise<EraOrder> {
  if (eraOrderCache && Date.now() - eraOrderCache.at < 3_600_000) return eraOrderCache.value;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return Promise.resolve(new Map());

  const value = Promise.resolve(createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  })
    .from("watch_eras")
    .select("name, display_order")
    .eq("is_active", true))
    .then(({ data, error }) => {
      if (error) {
        console.error("Daily Archive era order could not be read:", error.code);
        eraOrderCache = null;
        return new Map<string, number>();
      }
      return new Map((data ?? []).map(({ name, display_order }) => [String(name).toUpperCase(), Number(display_order)]));
    })
    .catch(() => {
      eraOrderCache = null;
      return new Map<string, number>();
    });

  eraOrderCache = { at: Date.now(), value };
  return value;
}

function compareEra(value: ArchiveVideo, answer: ArchiveVideo, order: EraOrder): Comparison {
  if (value.era === answer.era) return "match";
  const mine = order.get(value.era.toUpperCase());
  const target = order.get(answer.era.toUpperCase());
  if (mine === undefined || target === undefined || mine === target) return "different";
  return target < mine ? "earlier" : "later";
}

export function getAnswerVideo(round: ScheduledRound | undefined) {
  return videos.find(({ slug }) => slug === round?.video_slug) ?? null;
}

function compare(value: string, answer: string): Comparison {
  return value === answer ? "match" : "different";
}

function compareYear(value: number, answer: number): Comparison {
  if (value === answer) return "match";
  return answer < value ? "earlier" : "later";
}

function evaluateGuess(slug: string, answer: ArchiveVideo, order: EraOrder): Guess | null {
  const found = videos.find((video) => video.slug === slug);

  if (!found) return null;
  const video = { ...found, eraRank: order.get(found.era.toUpperCase()) ?? null };
  return {
    video,
    format: compare(video.format, answer.format),
    era: compareEra(video, answer, order),
    release: video.release && answer.release
      ? compare(video.release, answer.release)
      : "unknown",
    year: compareYear(video.year, answer.year),
    watchUrl: video.slug === answer.slug ? getWatchUrl(answer) : null,
  };
}

export function getRoundProgress(
  round: ScheduledRound | undefined,
  slugs: string[],
  order: EraOrder = new Map(),
): RoundProgress {
  const answer = videos.find(({ slug }) => slug === round?.video_slug);
  if (!round || !answer) return { guesses: [], hints: [] };

  const guesses: Guess[] = [];
  for (const slug of slugs) {
    const guess = evaluateGuess(slug, answer, order);
    if (!guess) continue;
    guesses.push(guess);
    if (guess.watchUrl) break;
  }

  const incorrect = guesses.filter(({ watchUrl }) => !watchUrl).length;
  const hints = round.hints_en.slice(0, incorrect).map((en, index) => ({
    en,
    "pt-BR": round.hints_pt_br[index],
  }));

  return { guesses: guesses.reverse(), hints };
}
