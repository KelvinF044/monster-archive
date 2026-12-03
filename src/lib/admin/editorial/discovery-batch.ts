import type { DiscoverySource, ScanResult } from "./model.ts";
import { NEWS_PRESETS, normalizedHomepage, type NewsProvider } from "./publishers.ts";

type Job = { provider: NewsProvider; name: string; sourceId?: string };

export function newsSearchJobs(sources: DiscoverySource[], includeX: boolean): Job[] {
  const presets = Object.keys(NEWS_PRESETS) as (keyof typeof NEWS_PRESETS)[];
  const managedSources = new Set<string>();
  const jobs: Job[] = [];
  for (const provider of presets) {
    const preset = NEWS_PRESETS[provider];
    const homepage = normalizedHomepage(preset.homepage_url);
    const matching = sources.filter(source => source.source_kind === preset.source_kind && normalizedHomepage(source.homepage_url) === homepage);
    matching.forEach(source => managedSources.add(source.id));
    if ((provider === "x" && !includeX) || (matching.length && !matching.some(source => source.is_active))) continue;
    jobs.push({ provider, name: preset.name });
  }
  for (const source of sources) {
    if (source.is_active && source.discovery_method === "rss" && source.feed_url && !managedSources.has(source.id)) {
      jobs.push({ provider: "rss", sourceId: source.id, name: source.name });
    }
  }
  return jobs;
}

export async function searchAllNews(sources: DiscoverySource[], includeX: boolean, scan: (job: Job) => Promise<ScanResult>): Promise<ScanResult> {
  const total = { scope: "all" as const, added: 0, duplicates: 0, matches: 0, truncated: false, failures: 0, failedSources: [] as string[] };
  const jobs = newsSearchJobs(sources, includeX);
  for (let offset = 0; offset < jobs.length; offset += 4) {
    const batch = jobs.slice(offset, offset + 4);
    const outcomes = await Promise.allSettled(batch.map(async job => scan(job)));
    outcomes.forEach((outcome, index) => {
      if (outcome.status === "rejected") {
        total.failedSources.push(batch[index].name);
        return;
      }
      const result = outcome.value;
      total.added += result.added;
      total.duplicates += result.duplicates;
      total.matches += result.matches;
      total.truncated ||= result.truncated;
      total.failures += result.failures ?? 0;
    });
  }
  return total;
}
