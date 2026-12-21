import "server-only";

import { archiveReason, type ArchiveReason } from "@/lib/admin/editorial/auto-archive";
import type { ServiceDatabase } from "@/lib/supabase/service";

/**
 * Takes old and off-topic news out of the review queue. Nothing is deleted:
 * the item stays listed in the review inbox, where an editor can put it back
 * (and then it is never archived automatically again).
 */
export async function archiveWaitingNews(db: ServiceDatabase, now = new Date()) {
  const archived: Record<ArchiveReason, number> = { stale: 0, off_topic: 0 };
  const { data, error } = await db.from("editorial_candidates").select("id, original_title, created_at")
    .eq("kind", "news").eq("status", "pending").is("auto_archived_at", null).order("created_at").limit(500);
  if (error) throw new Error(error.message);
  const groups: Record<ArchiveReason, string[]> = { stale: [], off_topic: [] };
  for (const item of (data ?? []) as { id: string; original_title: string; created_at: string }[]) {
    const reason = archiveReason(item, now);
    if (reason) groups[reason].push(item.id);
  }
  for (const reason of ["stale", "off_topic"] as const) {
    if (!groups[reason].length) continue;
    const { data: count, error: archiveError } = await db.rpc("automation_archive_news", { p_ids: groups[reason], p_reason: reason });
    if (archiveError) throw new Error(archiveError.message);
    archived[reason] = typeof count === "number" ? count : 0;
  }
  return archived;
}
