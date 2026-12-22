import type { WatchEra } from "../../components/WatchVideoGrid.tsx";

export type CampaignFilter = { type: "campaign" | "release"; id: string } | null;
export type SortOrder = "newest" | "oldest";
type Params = { get: (name: string) => string | null };

export const releaseSlug = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Era or album chosen in the page address (?era=drip, ?album=drip). Unknown values show everything. */
export function filterFromParams(params: Params, eras: WatchEra[]): CampaignFilter {
  const era = params.get("era");
  const campaign = era ? eras.find((item) => item.slug === era) : undefined;
  if (campaign) return { type: "campaign", id: campaign.id };
  const album = params.get("album");
  const release = album ? eras.find((item) => item.release && releaseSlug(item.release.name) === album)?.release : undefined;
  return release ? { type: "release", id: release.id } : null;
}

export function paramsFromFilter(filter: CampaignFilter, eras: WatchEra[]): Record<"era" | "album", string | null> {
  const release = filter?.type === "release" ? eras.find((item) => item.release?.id === filter.id)?.release : null;
  return {
    era: filter?.type === "campaign" ? eras.find((item) => item.id === filter.id)?.slug ?? null : null,
    album: release ? releaseSlug(release.name) : null,
  };
}

export const orderFromParams = (params: Params): SortOrder => (params.get("ordem") === "antigos" ? "oldest" : "newest");
