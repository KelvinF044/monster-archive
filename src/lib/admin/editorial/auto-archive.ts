import { titleIsAboutGroup } from "../review/news-signals.ts";

/** Pending news leaves the review queue by itself after this many days. */
export const STALE_AFTER_DAYS = 14;
/** News that only mentions the group in passing waits less. */
export const PASSING_AFTER_DAYS = 3;

export type ArchiveReason = "stale" | "off_topic";
type Pending = { original_title: string; created_at: string };

const DAY = 86_400_000;

/**
 * Why a pending news item can leave the queue, or null to keep it waiting.
 * Counted from the day it arrived, so every item gets time to be seen.
 */
export function archiveReason(item: Pending, now: Date): ArchiveReason | null {
  const waiting = now.getTime() - Date.parse(item.created_at);
  if (waiting > PASSING_AFTER_DAYS * DAY && !titleIsAboutGroup(item.original_title)) return "off_topic";
  return waiting > STALE_AFTER_DAYS * DAY ? "stale" : null;
}
