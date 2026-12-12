import "server-only";
import { canonicalSourceUrl, isNewsStatus, isUuid, readObject, type NewsStatus } from "../news/model";
import type { AdminDatabase } from "../news/queries";
import { isOfficialSourceKind, parseEvent } from "./model";
import { sameOfficialHost } from "./official-announcements";

import { AGENDA_BATCH_LIMIT } from "./discovery";
type BatchError = "invalid_request" | "database_error" | "invalid_relation" | "stale" | "review_failed" | "official_source_required" | "invalid_date" | "batch_bilingual_required";
type Outcome = { key: string; id?: string; error?: BatchError; existing?: boolean };

export async function scheduleBatch(db: AdminDatabase, action: string, value: unknown, target: unknown, confirmEvidence: boolean): Promise<Outcome[] | null> {
  if (!Array.isArray(value) || !value.length || value.length > AGENDA_BATCH_LIMIT) return null;
  if (action === "batch_transition") {
    if (target !== "approved" && target !== "published") return null;
    const items = value.map(item => readObject(item));
    if (items.some(item => !isUuid(item?.id) || !isNewsStatus(item?.expectedStatus)
      || typeof item?.expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(item.expectedUpdatedAt)))) return null;
    const unique = [...new Map(items.map(item => [item!.id as string, item!])).values()];
    return bound(unique, async item => {
      const id = item.id as string;
      const expected = item.expectedStatus as NewsStatus;
      const { data, error } = await db.rpc("transition_agenda_batch_item", {
        p_id: id, p_expected_status: expected, p_updated_at: item.expectedUpdatedAt, p_target: target,
      });
      if (error) {
        const reason: BatchError = error.message === "An official source must confirm the event." ? "official_source_required"
          : error.message === "Both Portuguese and English titles and summaries are required." ? "batch_bilingual_required"
          : error.message === "A confirmed calendar date is required." ? "invalid_date"
          : ["P0001", "23514"].includes(error.code) ? "review_failed" : "database_error";
        return { key: id, error: reason };
      }
      return data ? { key: id, id } : { key: id, error: "stale" };
    });
  }

  const parsed = value.map((value, index) => {
    const item = readObject(value);
    const raw = readObject(item?.fields);
    const fields = parseEvent(raw);
    const key = typeof raw?.slug === "string" ? raw.slug.slice(0,120) : String(index + 1);
    return { key, fields, sourceId: isUuid(item?.sourceId) ? item.sourceId : undefined };
  });
  const { data: sources, error } = await db.from("editorial_sources")
    .select("id,homepage_url,source_kind").eq("is_active", true).order("created_at");
  if (error) throw new Error("Could not load official sources");
  const official = (sources ?? []).filter(source => isOfficialSourceKind(source.source_kind));
  const unique = [...new Map(parsed.map(item => [item.fields.ok ? item.fields.fields.slug : item.key, item])).values()];

  return bound(unique, async ({ key, fields: parsedFields, sourceId }) => {
    if (!parsedFields.ok) return { key, error: "invalid_request" };
    const fields = parsedFields.fields;
    if (!fields.starts_on) return { key, error: "invalid_date" };
    const url = fields.official_event_url;
    const canonical = canonicalSourceUrl(url);
    const source = officialSourceFor(official, url, sourceId);
    if (!source || !canonical) return { key, error: "invalid_relation" };
    const { data, error } = await db.rpc("import_agenda_event_draft", {
      p_fields: { ...fields, confirm_official_evidence: confirmEvidence }, p_source_id: source.id, p_canonical_url: canonical,
    });
    return error || !isUuid(data?.id) ? { key, error: "database_error" } : { key, id: data.id, existing: data.created === false };
  });
}

type OfficialSource = { id: string; homepage_url: string; source_kind: string };

/** The registered official source that published an event URL. */
export function officialSourceFor<T extends OfficialSource>(official: T[], url: string | null, sourceId?: string) {
  if (!url) return undefined;
  return official.find(source => (!sourceId || source.id === sourceId) &&
    (sameOfficialHost(url, source.homepage_url) ||
      (source.source_kind === "official_group" && new URL(source.homepage_url).hostname.replace(/^www\./, "") === "ygfamily.com" &&
        new URL(url).hostname === "artist.ygfamily.co.kr")));
}

async function bound<T>(items: T[], run: (item: T) => Promise<Outcome>) {
  const result: Outcome[] = [];
  for (let i = 0; i < items.length; i += 6) {
    result.push(...await Promise.all(items.slice(i, i + 6).map(run)));
  }
  return result;
}
