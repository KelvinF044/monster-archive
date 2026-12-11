export type ActivityArea = "videos" | "news" | "agenda" | "sources" | "automation";
export type ActivityActor = "you" | "automatic" | "other";

export type ActivityEntry = {
  at: string;
  area: ActivityArea;
  actor: ActivityActor;
  /** English key, translated in the interface. */
  action: string;
  label: string;
  href: string | null;
  /** Changed fields or status change, already as English keys. */
  details: string[];
};

export type ActivityGroup = ActivityEntry & { count: number; labels: { label: string; href: string | null }[] };

/** Joins entries of the same kind done by the same actor within two minutes (bulk edits, imports). */
const LINK_ACTIONS = new Set(["Member linked to video", "Member removed from video", "Video added to collection", "Video removed from collection"]);

export function groupEntries(entries: ActivityEntry[]): ActivityGroup[] {
  const groups: ActivityGroup[] = [];
  let lastAt = 0;
  for (const entry of entries) {
    const at = Date.parse(entry.at);
    const last = groups.at(-1);
    // Links (members, collections) merge their names; other changes group only when identical.
    const isLink = LINK_ACTIONS.has(entry.action);
    if (last && last.action === entry.action && last.actor === entry.actor && last.area === entry.area
      && (isLink || last.details.join("|") === entry.details.join("|")) && lastAt - at <= 120_000) {
      last.count += 1;
      if (isLink) last.details = [...new Set([...last.details, ...entry.details])].slice(0, 12);
      lastAt = at;
      if (last.labels.length < 50 && !last.labels.some((item) => item.label === entry.label && item.href === entry.href)) last.labels.push({ label: entry.label, href: entry.href });
      continue;
    }
    lastAt = at;
    groups.push({ ...entry, details: [...entry.details], count: 1, labels: [{ label: entry.label, href: entry.href }] });
  }
  return groups;
}
