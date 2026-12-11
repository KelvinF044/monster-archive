"use client";

import { useState, type CSSProperties } from "react";
import type { WatchEra } from "@/components/WatchVideoGrid";
import { eraAccent } from "@/lib/design/colors";

export type CampaignFilter = { type: "campaign" | "release"; id: string } | null;

type FilterGroup = { id: string; label: string; campaigns: WatchEra[] };

function groupCampaigns(eras: WatchEra[]) {
  const groups = new Map<string, FilterGroup>();

  for (const era of eras) {
    const key = era.release?.id ?? era.id;
    const group = groups.get(key);

    if (group) {
      group.campaigns.push(era);
    } else {
      groups.set(key, { id: key, label: era.release?.name ?? era.name, campaigns: [era] });
    }
  }

  return [...groups.values()];
}

/** Release groups take the color of their own name (DRIP -> drip); single eras use their slug. */
function groupSlug(group: FilterGroup) {
  return group.label.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || group.campaigns[0].slug;
}

function chipClass(active: boolean) {
  return "tap-target inline-flex h-9 shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-purple-300 " +
    (active ? "border-(--accent) bg-(--accent)/20 text-white" : "border-white/12 bg-white/[0.04] text-zinc-300 hover:border-white/30 hover:text-white");
}

const dot = (color: string) => <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />;

/**
 * Era filter: one row of chips (swipe on phones). Tapping an album/release shows the whole
 * release and opens a second row with its individual eras.
 */
export function CampaignFilters({
  eras,
  filter,
  onChange,
  allLabel,
  campaignsLabel,
}: {
  eras: WatchEra[];
  filter: CampaignFilter;
  onChange: (filter: CampaignFilter) => void;
  allLabel: string;
  campaignsLabel: string;
}) {
  const groups = groupCampaigns(eras);
  const activeGroup = groups.find((group) =>
    (filter?.type === "release" && filter.id === group.id) ||
    (filter?.type === "campaign" && group.campaigns[0].release && group.campaigns.some(({ id }) => id === filter.id)));
  const [openId, setOpenId] = useState<string | null>(activeGroup?.id ?? null);
  const open = groups.find((group) => group.id === openId && group.campaigns[0].release);
  const row = "-mx-6 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0";

  return (
    <div className="mb-8 space-y-2">
      <div className={row} role="group" aria-label={campaignsLabel}>
        <button type="button" onClick={() => { onChange(null); setOpenId(null); }} aria-pressed={!filter}
          style={{ "--accent": "#a78bfa" } as CSSProperties} className={chipClass(!filter)}>
          {allLabel}
        </button>

        {groups.map((group) => {
          const linkedRelease = Boolean(group.campaigns[0].release);
          const color = eraAccent(groupSlug(group));
          const selected = linkedRelease ? activeGroup?.id === group.id : filter?.type === "campaign" && filter.id === group.id;
          return (
            <button
              key={group.id}
              type="button"
              aria-pressed={selected}
              aria-expanded={linkedRelease ? open?.id === group.id : undefined}
              onClick={() => {
                if (linkedRelease) {
                  onChange({ type: "release", id: group.id });
                  setOpenId(group.id);
                } else {
                  onChange({ type: "campaign", id: group.id });
                  setOpenId(null);
                }
              }}
              style={{ "--accent": color } as CSSProperties}
              className={chipClass(selected)}
            >
              {dot(color)}
              {group.label}
              {linkedRelease && <span aria-hidden="true" className={`text-[10px] opacity-70 transition ${open?.id === group.id ? "rotate-180" : ""}`}>▾</span>}
            </button>
          );
        })}
      </div>

      {open && (
        <div className={row + " rounded-2xl"} role="group" aria-label={`${campaignsLabel} · ${open.label}`}>
          <button type="button" onClick={() => onChange({ type: "release", id: open.id })}
            aria-pressed={filter?.type === "release" && filter.id === open.id}
            style={{ "--accent": eraAccent(groupSlug(open)) } as CSSProperties}
            className={chipClass(filter?.type === "release" && filter.id === open.id) + " h-8 text-[11px]"}>
            {allLabel} · {open.label}
          </button>
          {open.campaigns.map((era) => {
            const color = eraAccent(era.slug);
            const selected = filter?.type === "campaign" && filter.id === era.id;
            return (
              <button key={era.id} type="button" aria-pressed={selected} onClick={() => onChange({ type: "campaign", id: era.id })}
                style={{ "--accent": color } as CSSProperties} className={chipClass(selected) + " h-8 text-[11px]"}>
                {dot(color)}
                {era.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
