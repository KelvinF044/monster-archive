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

type ArchiveVideo = VideoOption & {
  era: string;
  release: string | null;
  year: number;
};

export type Guess = {
  video: ArchiveVideo;
  format: Comparison;
  era: Comparison;
  release: Comparison;
  year: Comparison;
  watchUrl: string | null;
};

export type PreviousVideo = { title: string; watchUrl: string };

type ScheduledRound = {
  play_date: string;
  video_slug: string;
  hints_pt_br: string[];
  hints_en: string[];
};

export type RoundProgress = { guesses: Guess[]; hints: { "pt-BR": string; en: string }[] };

// The Preview uses a curated sample of the published catalog.
const videos: ArchiveVideo[] = previewVideos.map((video) => ({
  ...video,
  format: video.format === "mv" ? "mv" : "performance",
}));
export const archivePreviewEnabled = process.env.VERCEL_ENV !== "production";
export const progressCookie = "monster-daily-archive";
export const archivePath = "/games/daily-archive";

export function getVideoOptions(): VideoOption[] {
  return videos.map(({ slug, title, format, youtubeId }) => ({ slug, title, format, youtubeId }));
}

function getWatchUrl(video: ArchiveVideo) {
  const collection = video.format === "mv" ? "music-videos" : "music-show-stages";
  return `https://www.themonsterarchive.com/watch/${collection}/${video.slug}`;
}

export function getPreviousVideo(round: ScheduledRound | undefined): PreviousVideo | null {
  const video = videos.find(({ slug }) => slug === round?.video_slug);
  return video ? { title: video.title, watchUrl: getWatchUrl(video) } : null;
}

export async function getScheduledRounds(dates: string[]): Promise<ScheduledRound[]> {
  const url = process.env.DAILY_ARCHIVE_SUPABASE_URL;
  const key = process.env.DAILY_ARCHIVE_SUPABASE_PUBLISHABLE_KEY;
  const readKey = process.env.DAILY_ARCHIVE_READ_KEY;
  if (!url || !key || !readKey) return [];

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { "x-daily-archive-key": readKey } },
  });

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

function compare(value: string, answer: string): Comparison {
  return value === answer ? "match" : "different";
}

function compareYear(value: number, answer: number): Comparison {
  if (value === answer) return "match";
  return answer < value ? "earlier" : "later";
}

function evaluateGuess(slug: string, answer: ArchiveVideo): Guess | null {
  const video = videos.find((video) => video.slug === slug);

  if (!video) return null;
  return {
    video,
    format: compare(video.format, answer.format),
    era: compare(video.era, answer.era),
    release: video.release && answer.release
      ? compare(video.release, answer.release)
      : "unknown",
    year: compareYear(video.year, answer.year),
    watchUrl: video.slug === answer.slug ? getWatchUrl(answer) : null,
  };
}

export function getRoundProgress(round: ScheduledRound | undefined, slugs: string[]): RoundProgress {
  const answer = videos.find(({ slug }) => slug === round?.video_slug);
  if (!round || !answer) return { guesses: [], hints: [] };

  const guesses: Guess[] = [];
  for (const slug of slugs) {
    const guess = evaluateGuess(slug, answer);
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
