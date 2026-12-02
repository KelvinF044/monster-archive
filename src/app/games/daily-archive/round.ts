import "server-only";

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

// A sample of the published catalog for the fixed round in Preview.
const videos: ArchiveVideo[] = previewVideos.map((video) => ({
  ...video,
  format: video.format === "mv" ? "mv" : "performance",
}));
const answerSlug = "yt-58536861495a73374a374d";
const previousAnswerSlug = "yt-3277415f623659486a7151";

export const archivePreviewEnabled = process.env.VERCEL_ENV !== "production";

export function getVideoOptions(): VideoOption[] {
  return videos.map(({ slug, title, format, youtubeId }) => ({ slug, title, format, youtubeId }));
}

function getWatchUrl(video: ArchiveVideo) {
  const collection = video.format === "mv" ? "music-videos" : "music-show-stages";
  return `https://www.themonsterarchive.com/watch/${collection}/${video.slug}`;
}

export function getPreviousVideo(): PreviousVideo | null {
  const video = videos.find(({ slug }) => slug === previousAnswerSlug);
  return video ? { title: video.title, watchUrl: getWatchUrl(video) } : null;
}

function compare(value: string, answer: string): Comparison {
  return value === answer ? "match" : "different";
}

function compareYear(value: number, answer: number): Comparison {
  if (value === answer) return "match";
  return answer < value ? "earlier" : "later";
}

export function evaluateGuess(slug: string): Guess | null {
  const answer = videos.find((video) => video.slug === answerSlug);
  const video = videos.find((video) => video.slug === slug);

  if (!answer || !video) return null;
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
