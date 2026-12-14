import { titleHint } from "./title-hints";

/**
 * Suggestions for the full catalog of a channel: the title first, then the
 * date of the video compared with what is already in the archive. They only
 * pre-fill the review form; the editor confirms before importing.
 */
export type CatalogTimeline = {
  /** When each era started: its first music video in the archive (or its first video). */
  eraStarts: { eraId: string; startsAt: string }[];
  /** Members tagged on group videos already in the archive, by date. */
  lineups: { publishedAt: string; memberIds: string[] }[];
  /** Era id used for videos from before the first era. */
  preDebutEraId: string | null;
};

type Catalog = Parameters<typeof titleHint>[1] & { collections: { id: string; slug: string }[] };

export type CatalogSuggestion = {
  collectionId: string;
  eraId: string;
  memberIds: string[];
  /** How the era was found: "title", "date" or none. */
  eraBy: "title" | "date" | null;
  /** Why the video is probably not needed, or null. */
  skip: "teaser" | "short" | "trailer" | null;
};

const TEASER = /teaser|티저|trailer|트레일러|spoiler|스포일러|coming soon|\bD-\s?\d|countdown|카운트다운|preview|미리보기|highlight medley|하이라이트 메들리|\bposter\b|motion poster/i;
const SHORT = /#shorts?\b/i;
/** "Live Performance" or "Introducing" videos before the debut belong to the pre-debut collection. */
const PRE_DEBUT_COLLECTION = /live performance|introducing|character playlist|evaluation|debut member/i;
const NOT_PRE_DEBUT_COLLECTION = /behind|making|reaction|teaser|티저|spoiler|비하인드|pre-debut song/i;

export function skipReason(title: string, durationSeconds: number | null | undefined): CatalogSuggestion["skip"] {
  if (SHORT.test(title) || (durationSeconds != null && durationSeconds > 0 && durationSeconds <= 60)) return "short";
  if (/trailer|트레일러/i.test(title)) return "trailer";
  if (TEASER.test(title)) return "teaser";
  return null;
}

/** Era whose start is the latest one on or before the date. */
export function eraByDate(date: string | null, timeline: CatalogTimeline) {
  if (!date) return null;
  const time = new Date(date).getTime();
  let best: { eraId: string; at: number } | null = null;
  for (const item of timeline.eraStarts) {
    const at = new Date(item.startsAt).getTime();
    // A few days of margin: teasers and pre-release content come before the MV.
    if (at - 3 * 86_400_000 <= time && (!best || at > best.at)) best = { eraId: item.eraId, at };
  }
  if (best) return best.eraId;
  return timeline.preDebutEraId;
}

/** Line-up of the group video closest in time. */
export function lineupAt(date: string | null, timeline: CatalogTimeline) {
  if (!date || !timeline.lineups.length) return [];
  const time = new Date(date).getTime();
  let best = timeline.lineups[0];
  for (const item of timeline.lineups) {
    if (Math.abs(new Date(item.publishedAt).getTime() - time) < Math.abs(new Date(best.publishedAt).getTime() - time)) best = item;
  }
  return best.memberIds;
}

export function suggestFromCatalog(
  video: { title: string; addedAt: string | null; durationSeconds?: number | null; defaultCollectionId: string | null; defaultEraId: string | null },
  catalog: Catalog,
  timeline: CatalogTimeline,
): CatalogSuggestion {
  const { override } = titleHint(video.title, catalog);
  const year = video.addedAt ? new Date(video.addedAt).getUTCFullYear() : null;

  let eraId = override.eraId ?? "";
  let eraBy: CatalogSuggestion["eraBy"] = eraId ? "title" : null;
  if (eraId && year) {
    // "Really Like You" in 2026 is the "REALLY LIKE YOU (2026)" era.
    const base = catalog.eras.find((era) => era.id === eraId)?.name;
    const yearly = base && catalog.eras.find((era) => era.name.toUpperCase() === `${base.toUpperCase()} (${year})`);
    if (yearly) eraId = yearly.id;
  }
  if (!eraId) {
    const byDate = eraByDate(video.addedAt, timeline) ?? video.defaultEraId;
    if (byDate) { eraId = byDate; eraBy = "date"; }
  }

  // A source's default collection is only a hint: never "music video" (an era
  // playlist also holds teasers and visual films) and "pre-debut" only before the debut.
  const defaultSlug = catalog.collections.find((item) => item.id === video.defaultCollectionId)?.slug;
  const sourceDefault = video.defaultCollectionId
    && defaultSlug !== "music-videos"
    && !(defaultSlug === "pre-debut" && eraId !== timeline.preDebutEraId)
    ? video.defaultCollectionId : "";
  let collectionId = override.collectionId ?? sourceDefault;
  if (eraId && eraId === timeline.preDebutEraId && PRE_DEBUT_COLLECTION.test(video.title) && !NOT_PRE_DEBUT_COLLECTION.test(video.title)) {
    collectionId = catalog.collections.find((item) => item.slug === "pre-debut")?.id ?? collectionId;
  }

  const skip = skipReason(video.title, video.durationSeconds);
  if (!collectionId && skip) collectionId = catalog.collections.find((item) => item.slug === "behind-the-scenes")?.id ?? "";

  // One or two names in the title: a solo/duo video. Otherwise the group line-up of that time.
  const memberIds = override.memberIds ?? lineupAt(video.addedAt, timeline);

  return { collectionId, eraId, memberIds, eraBy, skip };
}
