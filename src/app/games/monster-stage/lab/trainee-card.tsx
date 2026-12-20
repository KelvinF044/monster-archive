"use client";

import { useId, useState } from "react";

import { ATTRS, rankOf, traitsOf, traitsRevealed, TRAIT_REVEAL_DAYS, type Activity, type Attr, type Rank, type Trait, type Trainee } from "../engine";
import type { getCopy } from "../copy";
import { ACTIVITY_ICONS, ATTR_ICONS, IconEnergy, IconMood, type IconComponent } from "../icons";
import Portrait from "../portrait";
import type { LabWords } from "./strings";

/**
 * Proposal: a cleaner trainee card.
 * Closed: picture with rank, name, what she is doing now, energy and mood as bars (numbers only on
 * hover/long press and in the details) and her best skill. That is 1 number instead of 8.
 * Activity buttons are 44 px tall with drawn icons. Details open on tap:
 * variant "blocks" = six skill tiles with big numbers; variant "radar" = hexagon chart.
 */

type Copy = ReturnType<typeof getCopy>;

export const RANK_STYLE: Record<Rank, string> = {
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

export type CardVariant = "blocks" | "radar";

export function TraineeCard({ trainee: t, copy, words, day, variant = "blocks", defaultOpen = false, selected = false }: {
  trainee: Trainee; copy: Copy; words: LabWords; day: number; variant?: CardVariant; defaultOpen?: boolean; selected?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [activity, setActivity] = useState<Activity>(t.activity);
  const rank = rankOf(t.attrs);
  const current = activity.kind === "train" ? activity.attr : activity.kind;
  const best = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a));
  const worst = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
  const tired = t.energy < 30;
  const focusLeft = t.focus && t.focus.until >= day ? t.focus.until - day + 1 : 0;
  const BestIcon = ATTR_ICONS[best];
  const NowIcon = activity.kind === "job" ? null : ACTIVITY_ICONS[current as Attr | "rest"];
  const nowText = activity.kind === "job" ? copy.onJob(activity.daysLeft)
    : activity.kind === "rest" ? words.resting : words.training(copy.attrs[activity.attr]);

  return (
    <article className={`rounded-2xl border p-2.5 transition-colors duration-200 ${selected || open ? "border-[#ff2e88]/60 bg-[#ff2e88]/[0.07]" : "border-white/10 bg-white/[0.04]"}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className="relative shrink-0">
          <Portrait look={t.look} className={`h-14 w-14 rounded-xl bg-violet-500/20 ${tired ? "saturate-50" : ""}`} title={t.name} />
          <span className={`absolute -bottom-1 -left-1 inline-flex min-w-6 justify-center rounded-md px-1 text-[0.7rem] font-black leading-[1.15rem] shadow ring-2 ring-[#120c1f] ${RANK_STYLE[rank]}`}>{rank}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-[0.95rem] font-semibold text-zinc-50">{t.name}</span>
            {tired ? <span className="shrink-0 rounded-full bg-red-500/20 px-1.5 text-[0.65rem] font-semibold text-red-200">{words.tired}</span> : null}
          </span>
          <span className={`mt-0.5 flex items-center gap-1 text-xs ${activity.kind === "job" ? "text-amber-200" : "text-violet-200"}`}>
            {NowIcon ? <NowIcon size={14} duo={false} /> : null}
            <span className="truncate">{nowText}</span>
            {focusLeft && t.focus && activity.kind === "train" && activity.attr === t.focus.attr ? (
              <span className="shrink-0 rounded-full bg-emerald-500/20 px-1.5 text-[0.65rem] font-semibold text-emerald-200">+50%</span>
            ) : null}
          </span>
          <span className="mt-1.5 grid grid-cols-2 gap-3">
            <MiniMeter Icon={IconEnergy} label={copy.energy} value={t.energy} color={tired ? "bg-red-400" : "bg-emerald-400"} iconColor={tired ? "text-red-300" : "text-emerald-300"} />
            <MiniMeter Icon={IconMood} label={copy.mood} value={t.mood} color={t.mood < 35 ? "bg-orange-400" : "bg-sky-400"} iconColor={t.mood < 35 ? "text-orange-300" : "text-sky-300"} />
          </span>
        </span>
        <span className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-emerald-400/10 py-1 text-emerald-300" title={`${words.best}: ${copy.attrs[best]}`}>
          <BestIcon size={18} />
          <span className="text-sm font-bold tabular-nums text-emerald-100">{Math.floor(t.attrs[best])}</span>
        </span>
        <Chevron open={open} />
      </button>

      {activity.kind === "job" ? null : (
        <div className="mt-2.5 grid grid-cols-7 gap-1" role="group" aria-label={copy.activity}>
          {(["rest", ...ATTRS] as const).map((a) => {
            const Icon = ACTIVITY_ICONS[a];
            const on = current === a;
            const label = a === "rest" ? copy.rest : copy.train(copy.attrs[a]);
            return (
              <button key={a} type="button" title={label} aria-label={label} aria-pressed={on}
                onClick={() => setActivity(a === "rest" ? { kind: "rest" } : { kind: "train", attr: a })}
                className={`grid h-11 place-items-center rounded-xl transition-colors duration-150 ${on ? "bg-violet-600 text-white shadow-[inset_0_0_0_1px_rgba(221,214,254,0.55)]" : "bg-white/[0.06] text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`}>
                <Icon size={22} duo={on} />
              </button>
            );
          })}
        </div>
      )}

      {open ? (
        <div className="mt-3 border-t border-white/10 pt-3">
          <Traits trainee={t} copy={copy} day={day} />
          {variant === "blocks" ? <SkillTiles attrs={t.attrs} copy={copy} best={best} worst={worst} /> : <SkillRadar attrs={t.attrs} copy={copy} best={best} worst={worst} words={words} />}
          <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400">
            <span>{copy.energy} <b className="tabular-nums text-zinc-200">{Math.round(t.energy)}</b></span>
            <span>{copy.mood} <b className="tabular-nums text-zinc-200">{Math.round(t.mood)}</b></span>
            <span>{copy.age(t.age)}</span>
            <span>{copy.origins[t.origin]}</span>
            <span>{copy.potential} <b className="tabular-nums text-zinc-200">{t.potential}</b></span>
          </p>
        </div>
      ) : null}
    </article>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className={`shrink-0 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function MiniMeter({ Icon, label, value, color, iconColor }: { Icon: IconComponent; label: string; value: number; color: string; iconColor: string }) {
  return (
    <span className="flex items-center gap-1.5" title={`${label}: ${Math.round(value)}`}>
      <Icon size={14} className={`shrink-0 ${iconColor}`} />
      <span className="sr-only">{label} {Math.round(value)}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </span>
    </span>
  );
}

function Traits({ trainee: t, copy, day }: { trainee: Trainee; copy: Copy; day: number }) {
  const hiddenIn = traitsRevealed(t, day) ? 0 : t.joinedDay + TRAIT_REVEAL_DAYS - day;
  const traits = traitsOf(t);
  return (
    <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
      {traits.map((tr) => (
        <span key={tr} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${hiddenIn > 0 ? "bg-white/10 text-zinc-400" : TRAIT_STYLE[tr]}`}>
          {hiddenIn > 0 ? "???" : copy.traitNames[tr]}
        </span>
      ))}
      {hiddenIn > 0 ? <span className="text-xs text-zinc-500">{copy.traitRevealIn(hiddenIn)}</span> : null}
    </div>
  );
}

/** Variant A: six tiles, icon + big number + thin bar. Best and weakest are outlined. */
function SkillTiles({ attrs, copy, best, worst }: { attrs: Record<Attr, number>; copy: Copy; best: Attr; worst: Attr }) {
  return (
    <ul className="grid grid-cols-3 gap-1.5">
      {ATTRS.map((a) => {
        const Icon = ATTR_ICONS[a];
        const ring = a === best ? "ring-1 ring-emerald-400/60" : a === worst ? "ring-1 ring-orange-400/60" : "";
        return (
          <li key={a} className={`rounded-xl bg-white/[0.05] px-2 py-1.5 ${ring}`}>
            <span className={`flex items-center gap-1 text-[0.7rem] ${a === best ? "text-emerald-300" : a === worst ? "text-orange-300" : "text-zinc-400"}`}>
              <Icon size={14} duo={false} />
              <span className="truncate">{copy.attrs[a]}</span>
            </span>
            <span className="block text-base font-bold leading-tight tabular-nums text-zinc-50">{Math.floor(attrs[a])}</span>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-gradient-to-r from-violet-500 to-[#ff7ab8]" style={{ width: `${attrs[a]}%` }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Variant B: hexagon chart, one corner per skill, with icon and number around it. */
function SkillRadar({ attrs, copy, best, worst, words }: { attrs: Record<Attr, number>; copy: Copy; best: Attr; worst: Attr; words: LabWords }) {
  const fillId = useId();
  const C = 60;
  const R = 44;
  const point = (i: number, v: number) => {
    const a = (Math.PI / 180) * (-90 + 60 * i);
    return [C + R * v * Math.cos(a), C + R * v * Math.sin(a)] as const;
  };
  const ring = (v: number) => ATTRS.map((_, i) => point(i, v).join(",")).join(" ");
  const shape = ATTRS.map((a, i) => point(i, Math.max(0.04, attrs[a] / 100)).join(",")).join(" ");
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-[9.5rem] w-[9.5rem] shrink-0">
        <svg viewBox="0 0 120 120" className="absolute inset-[0.875rem] h-[7.75rem] w-[7.75rem] overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ff7ab8" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          {[1, 0.66, 0.33].map((v) => <polygon key={v} points={ring(v)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />)}
          {ATTRS.map((a, i) => <line key={a} x1={C} y1={C} x2={point(i, 1)[0]} y2={point(i, 1)[1]} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />)}
          <polygon points={shape} fill={`url(#${fillId})`} stroke="#ff7ab8" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        {ATTRS.map((a, i) => {
          const Icon = ATTR_ICONS[a];
          const ang = (Math.PI / 180) * (-90 + 60 * i);
          const left = 50 + 46 * Math.cos(ang);
          const top = 50 + 46 * Math.sin(ang);
          return (
            <span key={a} title={copy.attrs[a]} className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 rounded-full bg-[#120c1f]/90 px-1 text-[0.7rem] font-bold tabular-nums ${a === best ? "text-emerald-300" : a === worst ? "text-orange-300" : "text-zinc-200"}`}
              style={{ left: `${left}%`, top: `${top}%` }}>
              <Icon size={13} duo={false} />{Math.floor(attrs[a])}
            </span>
          );
        })}
      </div>
      <dl className="min-w-0 space-y-1.5 text-xs">
        <div><dt className="text-zinc-500">{words.best}</dt><dd className="font-semibold text-emerald-300">{copy.attrs[best]} · {Math.floor(attrs[best])}</dd></div>
        <div><dt className="text-zinc-500">{words.weakest}</dt><dd className="font-semibold text-orange-300">{copy.attrs[worst]} · {Math.floor(attrs[worst])}</dd></div>
      </dl>
    </div>
  );
}
