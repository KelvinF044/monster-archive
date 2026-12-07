import type { EditorialSource } from "../news/model.ts";
import { compareDiscoveredDates, EVENT_PROVIDERS, type EventDiscoveryResult, type EventSearchSource, type EventSuggestion } from "./discovery.ts";
import { isOfficialSourceKind } from "./model.ts";
import { FUJI_HOMEPAGE, SBS_HOMEPAGE, YG_JAPAN_HOMEPAGE } from "./source-config.ts";

const integratedHomepages = new Set([FUJI_HOMEPAGE, SBS_HOMEPAGE, YG_JAPAN_HOMEPAGE, "https://ygfamily.com/"]);
const priority = (item: EventSuggestion) => Number(Boolean(item.existingId)) * 4
  + Number(item.fields.time_kind === "timed") * 2 + Number(Boolean(item.sourceId));

export async function searchAllEvents(sources: EditorialSource[], past: boolean, search: (source: EventSearchSource) => Promise<EventDiscoveryResult>): Promise<EventDiscoveryResult> {
  const jobs: EventSearchSource[] = EVENT_PROVIDERS
    .filter(provider => provider !== "official")
    .map(provider => ({ provider }));
  for (const source of sources) {
    if (source.is_active && isOfficialSourceKind(source.source_kind) && (source.feed_url || !integratedHomepages.has(source.homepage_url))) {
      jobs.push({ provider: "official", sourceId: source.id, name: source.name });
    }
  }

  const suggestions = new Map<string, EventSuggestion>();
  const unavailable: EventSearchSource[] = [];
  for (let offset = 0; offset < jobs.length; offset += 4) {
    const batch = jobs.slice(offset, offset + 4);
    const outcomes = await Promise.allSettled(batch.map(async job => search(job)));
    outcomes.forEach((outcome, index) => {
      if (outcome.status === "rejected") {
        unavailable.push(batch[index]);
        return;
      }
      const result = outcome.value;
      if (result.incomplete) unavailable.push(batch[index]);
      for (const suggestion of result.suggestions) {
        const { fields } = suggestion;
        const previous = suggestions.get(fields.slug);
        if (!previous || priority(suggestion) > priority(previous)) {
          suggestions.set(fields.slug, suggestion);
        }
      }
    });
  }

  return {
    suggestions: [...suggestions.values()].sort((a, b) => compareDiscoveredDates(a.fields, b.fields, past)),
    incomplete: unavailable.length > 0,
    unavailable,
  };
}
