import "server-only";

import { loadGaps } from "@/lib/admin/gaps/data";
import type { AdminDatabase } from "@/lib/admin/news/queries";
import type { ServiceDatabase } from "@/lib/supabase/service";

/**
 * Links a published event to the published video of the same music program
 * on the same day (the most certain suggestion of "Gaps and links"). Weaker
 * suggestions (next day, same day only) still wait for the editor.
 */
export async function autoLinkEventVideos(db: ServiceDatabase) {
  const gaps = await loadGaps(db as unknown as AdminDatabase);
  const rows = gaps.eventVideos
    .filter((item) => item.reason === "same_day_show")
    .map((item) => ({ event_id: item.eventId, video_id: item.videoId }));
  if (!rows.length) return { linked: 0, examples: [] as string[] };
  const { data, error } = await db.from("agenda_event_videos")
    .upsert(rows, { onConflict: "event_id,video_id", ignoreDuplicates: true })
    .select("event_id, video_id");
  if (error) throw new Error(error.message);
  const linked = data ?? [];
  return {
    linked: linked.length,
    examples: linked.slice(0, 5).map((row) => gaps.events[row.event_id as string]?.title ?? "").filter(Boolean),
  };
}
