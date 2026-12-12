import "server-only";

import { canonicalSourceUrl } from "@/lib/admin/news/model";
import { officialSourceFor } from "@/lib/admin/schedule/batch";
import type { EventSuggestion } from "@/lib/admin/schedule/discovery";
import { isOfficialSourceKind, parseEvent } from "@/lib/admin/schedule/model";
import type { ServiceDatabase } from "@/lib/supabase/service";

export type AgendaUpkeep = {
  /** New events saved as drafts (never published). */
  saved: number;
  /** Events that could not be saved; they stay listed in the review inbox. */
  unsaved: EventSuggestion[];
  /** Published or draft events whose time the official source confirmed. */
  timesConfirmed: number;
  /** Past events marked as completed. */
  completed: number;
};

/**
 * Runs after the agenda search: saves new official events as drafts, fills
 * in times the official source has confirmed since and marks past events as
 * completed. Publishing an event still needs an editor.
 */
export async function upkeepAgenda(db: ServiceDatabase, suggestions: EventSuggestion[]): Promise<AgendaUpkeep> {
  const result: AgendaUpkeep = { saved: 0, unsaved: [], timesConfirmed: 0, completed: 0 };

  const { data: sources, error } = await db.from("editorial_sources")
    .select("id, homepage_url, source_kind").eq("is_active", true).order("created_at");
  if (error) throw new Error("Could not load official sources");
  const official = (sources ?? []).filter((source) => isOfficialSourceKind(source.source_kind)) as
    { id: string; homepage_url: string; source_kind: string }[];

  // 1. New events -> drafts.
  for (const suggestion of suggestions.filter((item) => !item.existingId && item.fields.starts_on)) {
    const parsed = parseEvent(suggestion.fields);
    const url = suggestion.fields.official_event_url;
    const source = officialSourceFor(official, url || null, suggestion.sourceId);
    const canonical = canonicalSourceUrl(url);
    if (!parsed.ok || !source || !canonical) {
      result.unsaved.push(suggestion);
      continue;
    }
    const { data, error: saveError } = await db.rpc("automation_import_agenda_draft", {
      p_fields: parsed.fields, p_source_id: source.id, p_canonical_url: canonical,
    });
    if (saveError || !data) {
      console.error("Agenda draft could not be saved:", saveError?.message);
      result.unsaved.push(suggestion);
    } else if ((data as { created?: boolean }).created) {
      result.saved += 1;
    }
  }

  // 2. Times confirmed later by the official source.
  const timed = suggestions.filter((item) => item.existingId && item.fields.time_kind === "timed");
  if (timed.length) {
    const { data: pending, error: pendingError } = await db.from("agenda_events")
      .select("id, starts_on, ends_on, timezone")
      .in("id", timed.map((item) => item.existingId as string))
      .eq("time_kind", "time_tba").eq("event_status", "confirmed").neq("status", "archived");
    if (pendingError) throw new Error("database_error");
    for (const event of pending ?? []) {
      const suggestion = timed.find((item) => item.existingId === event.id);
      const parsed = suggestion && parseEvent(suggestion.fields);
      if (!parsed?.ok || !parsed.fields.starts_at) continue;
      const fields = parsed.fields;
      // Only fill the time: the dates must be the ones already published.
      if (fields.starts_on !== event.starts_on || (fields.ends_on ?? null) !== (event.ends_on ?? null)) continue;
      if (event.timezone && fields.timezone !== event.timezone) continue;
      const { data: changed, error: timeError } = await db.rpc("automation_confirm_event_time", {
        p_id: event.id, p_starts_at: fields.starts_at, p_ends_at: fields.ends_at, p_timezone: fields.timezone,
      });
      if (timeError) console.error("Event time could not be confirmed:", timeError.message);
      else if (changed) result.timesConfirmed += 1;
    }
  }

  // 3. Past events -> completed.
  const { data: completed, error: completeError } = await db.rpc("automation_complete_past_events");
  if (completeError) console.error("Past events could not be completed:", completeError.message);
  else result.completed = typeof completed === "number" ? completed : 0;

  return result;
}
