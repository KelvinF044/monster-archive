"use client";

import type { getCopy } from "../copy";
import { TAB_ICONS, type TabIconKey } from "../icons";

/**
 * Proposal: navigation.
 * Phone: bar fixed at the bottom, 64 px + the phone's safe area, five equal tabs. The active tab
 * gets a violet pill behind the icon (the pill slides between tabs in Part 2), labels stay
 * visible at 11 px. Badges: number for new job offers, dot for goals.
 * Computer: the same pills on the left rail.
 */

type Copy = ReturnType<typeof getCopy>;

export const TABS: TabIconKey[] = ["trainees", "jobs", "agency", "auditions", "goals"];

type Props = {
  copy: Copy;
  active: TabIconKey;
  onChange: (t: TabIconKey) => void;
  jobs?: number;
  goalsDot?: boolean;
  className?: string;
};

function Badge({ tab, jobs, goalsDot }: { tab: TabIconKey; jobs?: number; goalsDot?: boolean }) {
  if (tab === "jobs" && jobs) {
    return <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-amber-400 px-1 text-[0.625rem] font-bold leading-none text-black ring-2 ring-[#0e0a19]">{jobs}</span>;
  }
  if (tab === "goals" && goalsDot) {
    return <span className="absolute right-0.5 top-0 h-2.5 w-2.5 rounded-full bg-[#ff2e88] ring-2 ring-[#0e0a19]" />;
  }
  return null;
}

export function TabBar({ copy, active, onChange, jobs, goalsDot, className = "" }: Props) {
  return (
    <nav aria-label="Menu" className={`grid grid-cols-5 border-t border-white/10 bg-[#0e0a19] pb-[env(safe-area-inset-bottom)] ${className}`}>
      {TABS.map((t) => {
        const Icon = TAB_ICONS[t];
        const on = active === t;
        return (
          <button key={t} type="button" onClick={() => onChange(t)} aria-current={on ? "page" : undefined}
            className="flex h-16 min-w-0 flex-col items-center justify-center gap-1">
            <span className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 ${on ? "bg-violet-600 text-white" : "text-zinc-400"}`}>
              <Icon size={22} duo={on} />
              <Badge tab={t} jobs={jobs} goalsDot={goalsDot} />
            </span>
            <span className={`max-w-full truncate px-0.5 text-[0.6875rem] leading-none ${on ? "font-semibold text-white" : "text-zinc-400"}`}>{copy.tabs[t]}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function TabRail({ copy, active, onChange, jobs, goalsDot, className = "" }: Props) {
  return (
    <nav aria-label="Menu" className={`flex w-[4.5rem] flex-col gap-1 border-r border-white/10 bg-black/60 py-2 ${className}`}>
      {TABS.map((t) => {
        const Icon = TAB_ICONS[t];
        const on = active === t;
        return (
          <button key={t} type="button" onClick={() => onChange(t)} aria-current={on ? "page" : undefined}
            className={`group flex flex-col items-center gap-1 py-1.5 text-[0.6875rem] ${on ? "font-semibold text-white" : "text-zinc-400 hover:text-zinc-100"}`}>
            <span className={`relative grid h-8 w-12 place-items-center rounded-full transition-colors duration-200 ${on ? "bg-violet-600" : "group-hover:bg-white/10"}`}>
              <Icon size={22} duo={on} />
              <Badge tab={t} jobs={jobs} goalsDot={goalsDot} />
            </span>
            <span className="max-w-full truncate px-0.5 leading-none">{copy.tabs[t]}</span>
          </button>
        );
      })}
    </nav>
  );
}
