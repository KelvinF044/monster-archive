"use client";

import { RESOURCE_ICONS } from "../icons";

/**
 * Proposal: resource bar. One pill per resource with a tinted icon and the value in bold
 * tabular numbers. The coin icon already says "won", so the value drops the duplicated ₩.
 * Members show a 7-step track instead of a second number. A gain shows a small green
 * bubble ("+2 mi") that floats away (CSS now, Motion in Part 2).
 */

export type ResourceId = keyof typeof RESOURCE_ICONS;

export type ResourceItem = {
  id: ResourceId;
  label: string;
  value: string;
  /** "+2 mi", "+40"… shown as a floating bubble when the value goes up. */
  delta?: string;
  /** Money below zero, etc. */
  warn?: boolean;
  /** Members: filled and total steps. */
  steps?: { filled: number; total: number };
};

const TINT: Record<ResourceId, string> = {
  money: "bg-amber-300/15 text-amber-300",
  fame: "bg-violet-400/20 text-violet-300",
  fans: "bg-[#ff7ab8]/15 text-[#ff7ab8]",
  members: "bg-sky-400/15 text-sky-300",
};

export function ResourceBar({ items, labels = false, className = "" }: { items: ResourceItem[]; labels?: boolean; className?: string }) {
  return (
    <div className={`flex min-w-0 items-center justify-between gap-1 sm:justify-center sm:gap-2 ${className}`}>
      {items.map((r) => <ResourcePill key={r.id} item={r} label={labels} />)}
    </div>
  );
}

function ResourcePill({ item: r, label }: { item: ResourceItem; label: boolean }) {
  const Icon = RESOURCE_ICONS[r.id];
  return (
    <span title={r.label}
      className={`relative flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-2 ${r.id === "money" || r.id === "fans" ? "min-w-0" : "shrink-0"} ${r.warn ? "bg-red-500/15 ring-1 ring-red-400/60" : "bg-white/[0.06]"}`}>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${r.warn ? "bg-red-400/20 text-red-300" : TINT[r.id]}`}>
        <Icon size={16} />
      </span>
      <span className="flex min-w-0 flex-col leading-none">
        {label ? <span className="mb-0.5 text-[0.65rem] font-medium text-zinc-400">{r.label}</span> : <span className="sr-only">{r.label}</span>}
        <span className={`truncate text-[0.8125rem] font-bold tabular-nums ${r.warn ? "text-red-200" : "text-zinc-50"}`}>{r.value}</span>
        {r.steps ? (
          <span className="mt-0.5 flex gap-[2px]" aria-hidden="true">
            {Array.from({ length: r.steps.total }, (_, i) => (
              <span key={i} className={`h-[3px] w-1 rounded-full ${i < r.steps!.filled ? "bg-sky-300" : "bg-white/15"}`} />
            ))}
          </span>
        ) : null}
      </span>
      {r.delta ? (
        <span key={r.delta + r.value} className="ms-delta pointer-events-none absolute -top-3 right-0 rounded-full bg-emerald-400 px-1.5 py-px text-[0.65rem] font-bold tabular-nums text-black shadow" aria-hidden="true">
          {r.delta}
        </span>
      ) : null}
    </span>
  );
}
