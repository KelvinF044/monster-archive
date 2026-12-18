"use client";

import { ATTRS, rankOf, traitsOf, traitsRevealed, TRAIT_REVEAL_DAYS, type Attr, type Rank, type Trait, type Trainee } from "../engine";
import type { getCopy } from "../copy";
import Portrait from "../portrait";

/**
 * Static copies of today's pieces from game.tsx (same classes and emojis), so the lab can show the
 * current version next to the proposal at the same size. Read-only: nothing here changes the game.
 */

type Copy = ReturnType<typeof getCopy>;

const ACT_ICON: Record<Attr | "rest", string> = { rest: "💤", vocal: "🎤", dance: "💃", rap: "🎧", visual: "📸", charisma: "✨", variety: "😂" };
export const CURRENT_TAB_ICON = { trainees: "👥", jobs: "💼", agency: "🏢", auditions: "🎤", goals: "🎯" } as const;

const RANK_STYLE: Record<Rank, string> = {
  D: "bg-zinc-700 text-zinc-100",
  C: "bg-sky-700 text-white",
  B: "bg-emerald-600 text-white",
  A: "bg-violet-600 text-white",
  S: "bg-amber-400 text-black",
  SS: "bg-gradient-to-r from-[#ff2e88] to-amber-300 text-black",
};

const TRAIT_STYLE: Record<Trait, string> = {
  hardworking: "bg-emerald-500/20 text-emerald-200", lazy: "bg-zinc-500/25 text-zinc-300", shy: "bg-sky-500/20 text-sky-200",
  competitive: "bg-red-500/20 text-red-200", cheerful: "bg-amber-400/20 text-amber-200", perfectionist: "bg-violet-500/25 text-violet-200",
  natural: "bg-pink-500/25 text-pink-200", sensitive: "bg-indigo-500/25 text-indigo-200",
};

export function CurrentResources({ items }: { items: { icon: string; label: string; value: string; warn?: boolean }[] }) {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 text-xs sm:gap-3">
      {items.map((r) => (
        <span key={r.label} title={r.label} className="flex min-w-0 items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 sm:px-3">
          <span className="text-[#ff7ab8]" aria-hidden="true">{r.icon}</span>
          <span className="sr-only">{r.label}</span>
          <span className={`truncate font-semibold tabular-nums ${r.warn ? "text-red-300" : "text-zinc-100"}`}>{r.value}</span>
        </span>
      ))}
    </div>
  );
}

function RankBadge({ rank }: { rank: Rank }) {
  return <span className={`inline-flex min-w-7 justify-center rounded-md px-1.5 py-0.5 text-xs font-black ${RANK_STYLE[rank]}`}>{rank}</span>;
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-[0.65rem]">
      <div className="flex justify-between text-zinc-400"><span>{label}</span><span className="tabular-nums text-zinc-200">{Math.round(value)}</span></div>
      <div className="mt-0.5 h-1 rounded-full bg-white/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function AttrBars({ attrs, copy, highlight }: { attrs: Record<string, number>; copy: Copy; highlight?: { low: Attr; high: Attr } }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[0.7rem]">
      {ATTRS.map((attr) => (
        <li key={attr}>
          <div className={`flex justify-between ${highlight?.high === attr ? "text-emerald-300" : highlight?.low === attr ? "text-orange-300" : "text-zinc-400"}`}><span>{ACT_ICON[attr]} {copy.attrs[attr]}</span><span className="tabular-nums text-zinc-200">{Math.floor(attrs[attr])}</span></div>
          <div className="mt-0.5 h-1 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#ff7ab8]" style={{ width: `${attrs[attr]}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function TraitChips({ traits, copy, className = "", hiddenIn = 0 }: { traits: Trait[]; copy: Copy; className?: string; hiddenIn?: number }) {
  if (hiddenIn > 0) {
    return (
      <span className={`flex flex-wrap items-center gap-1 ${className}`}>
        {traits.map((t) => <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-[0.62rem] font-semibold text-zinc-400">???</span>)}
        <span className="text-[0.62rem] text-zinc-500">{copy.traitRevealIn(hiddenIn)}</span>
      </span>
    );
  }
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {traits.map((t) => <span key={t} className={`rounded-full px-2 py-0.5 text-[0.62rem] font-semibold ${TRAIT_STYLE[t]}`}>{copy.traitNames[t]}</span>)}
    </span>
  );
}

/** Today's trainee card (TraineeRow in game.tsx), always shown open. */
export function CurrentTraineeCard({ trainee: t, copy, day, open = true }: { trainee: Trainee; copy: Copy; day: number; open?: boolean }) {
  const focusLeft = t.focus && t.focus.until >= day ? t.focus.until - day + 1 : 0;
  const rank = rankOf(t.attrs);
  const current = t.activity.kind === "train" ? t.activity.attr : t.activity.kind;
  const strongest = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a));
  const weakest = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
  return (
    <article className={`rounded-xl border p-2 ${open ? "border-[#ff2e88]/70 bg-[#ff2e88]/10" : "border-white/10 bg-white/5"}`}>
      <div className="flex w-full items-center gap-2 text-left">
        <Portrait look={t.look} className="h-14 w-14 shrink-0 rounded-lg bg-violet-500/20" title={t.name} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5"><RankBadge rank={rank} /><span className="truncate text-sm font-semibold">{t.name}</span>
            {focusLeft && t.focus ? <span className="ml-auto shrink-0 rounded bg-emerald-500/20 px-1.5 text-[0.6rem] text-emerald-200">{ACT_ICON[t.focus.attr]} {copy.focusBadge(focusLeft)}</span> : null}</span>
          <span className="mt-1 grid grid-cols-2 gap-2">
            <Meter label={copy.energy} value={t.energy} color={t.energy < 30 ? "bg-red-400" : "bg-emerald-400"} />
            <Meter label={copy.mood} value={t.mood} color={t.mood < 35 ? "bg-orange-400" : "bg-sky-400"} />
          </span>
        </span>
      </div>
      {t.activity.kind === "job" ? (
        <p className="mt-2 rounded-lg bg-amber-400/15 px-3 py-1 text-xs text-amber-200">{copy.onJob(t.activity.daysLeft)}</p>
      ) : (
        <div className="mt-2 grid grid-cols-7 gap-1">
          {(["rest", ...ATTRS] as const).map((a) => (
            <span key={a} className={`rounded-lg py-1 text-center text-base leading-none ${current === a ? "bg-violet-600 ring-1 ring-violet-300" : "bg-black/30"}`}>{ACT_ICON[a]}</span>
          ))}
        </div>
      )}
      <div className="mt-2 border-t border-white/10 pt-2">
        <TraitChips traits={traitsOf(t)} copy={copy} className="mb-1.5" hiddenIn={traitsRevealed(t, day) ? 0 : t.joinedDay + TRAIT_REVEAL_DAYS - day} />
        <AttrBars attrs={t.attrs} copy={copy} highlight={{ low: weakest, high: strongest }} />
        <p className="mt-1.5 text-[0.7rem] text-zinc-400">
          <span className="text-emerald-300">▲ {copy.attrs[strongest]}</span> · <span className="text-orange-300">▼ {copy.attrs[weakest]}</span>
          {open ? <> · {copy.age(t.age)} · {copy.origins[t.origin]} · {copy.potential} {t.potential}</> : null}
        </p>
      </div>
    </article>
  );
}

/** Today's bottom navigation on phones (icon rail on computers). */
export function CurrentTabBar({ copy, active, jobs }: { copy: Copy; active: keyof typeof CURRENT_TAB_ICON; jobs: number }) {
  const tabs = Object.keys(CURRENT_TAB_ICON) as (keyof typeof CURRENT_TAB_ICON)[];
  return (
    <nav className="flex justify-around border-t border-white/10 bg-black/60">
      {tabs.map((t) => (
        <span key={t} className={`relative flex flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-[0.65rem] ${active === t ? "bg-violet-600/80 text-white" : "text-zinc-400"}`}>
          <span className="text-lg leading-none" aria-hidden="true">{CURRENT_TAB_ICON[t]}</span>
          <span className="max-w-full truncate">{copy.tabs[t]}</span>
          {t === "goals" ? <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-[#ff2e88]" /> : null}
          {t === "jobs" && jobs ? <span className="absolute right-1.5 top-0.5 rounded-full bg-amber-400 px-1 text-[0.6rem] font-bold text-black">{jobs}</span> : null}
        </span>
      ))}
    </nav>
  );
}
