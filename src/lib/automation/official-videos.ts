import "server-only";

import { canonicalSourceUrl } from "@/lib/admin/news/model";
import { parseEvent } from "@/lib/admin/schedule/model";
import { normalizedHomepage } from "@/lib/admin/editorial/publishers";
import { renderOfficialAlert } from "@/lib/automation/official-alert";
import { premiereEvent, watchUrl, type OfficialVideo } from "@/lib/automation/premieres";
import { deliverAdminEmail } from "@/lib/automation/review-digest";
import type { ServiceDatabase } from "@/lib/supabase/service";

/**
 * Right after a discovery run finds new videos on the group's own channel:
 * scheduled premieres become agenda drafts and the admin gets an e-mail at
 * once, instead of waiting for the next morning's summary.
 */
export async function announceOfficialVideos(db: ServiceDatabase, videos: OfficialVideo[]) {
  const result = { videos: videos.length, premieres: 0, drafts: 0, emailed: false };
  if (!videos.length) return result;

  const premieres = videos.filter((video): video is OfficialVideo & { premiereAt: string } => Boolean(video.premiereAt));
  result.premieres = premieres.length;
  // A premiere that only changed its time keeps its draft: the e-mail asks the editor to correct it.
  const fresh = premieres.filter((video) => !video.previousPremiereAt);
  if (fresh.length) {
    const { data, error } = await db.from("editorial_sources").select("id, homepage_url").eq("source_kind", "official_group").eq("is_active", true);
    if (error) throw new Error(error.message);
    const yg = data?.find((source) => normalizedHomepage(source.homepage_url as string) === "ygfamily.com");
    for (const video of yg ? fresh : []) {
      const parsed = parseEvent(premiereEvent(video));
      if (!parsed.ok) continue;
      const { data: saved, error: saveError } = await db.rpc("automation_import_agenda_draft", {
        p_fields: parsed.fields, p_source_id: yg!.id, p_canonical_url: canonicalSourceUrl(watchUrl(video.videoId)),
      });
      if (saveError) console.error("Premiere draft could not be saved:", saveError.message);
      else if ((saved as { created?: boolean } | null)?.created) result.drafts += 1;
    }
  }

  const { subject, html } = renderOfficialAlert(videos, result.drafts > 0);
  result.emailed = await deliverAdminEmail(subject, html);
  return result;
}
