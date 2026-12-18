import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import {
  ATTRS, TRAIT_REVEAL_DAYS, rankOf, setActivity, traitsOf, traitsRevealed,
  type Activity, type Attr, type GameState, type Trainee,
} from "../engine";
import Portrait from "../portrait";
import { getHudCopy } from "../hud/hud-copy";
import { ACTIVITY_ICONS, ATTR_ICONS, IconEnergy, IconHelp, IconMood, type IconComponent } from "../icons";
import { DUR, EASE } from "../motion-tokens";
import PanelFade from "../ui/PanelFade";
import SkillTiles from "../ui/SkillTiles";
import TraitChips from "../ui/TraitChips";
import { RANK_STYLE, type Copy } from "../ui/shared";

/** Trainees tab: sortable list, each card with energy, mood, activity picker and attributes. */
export default function TraineePanel({ game, setGame, copy, selected, onSelect }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; selected: string | null; onSelect: (id: string | null) => void;
}) {
  const [sort, setSort] = useState<"default" | "rank" | "energy">("default");
  const [help, setHelp] = useState(false);
  const { locale } = useLanguage();
  const h = getHudCopy(locale);
  if (!game.trainees.length) return <p className="text-sm text-zinc-400">{copy.noTrainees}</p>;
  const avg = (t: Trainee) => ATTRS.reduce((sum, a) => sum + t.attrs[a], 0);
  const list = [...game.trainees].sort((a, b) => (sort === "rank" ? avg(b) - avg(a) : sort === "energy" ? a.energy - b.energy : 0));
  return (
    <PanelFade>
      <div className="mb-2 flex items-center gap-1 text-xs" role="group" aria-label={copy.sortBy}>
        <span className="mr-1 text-zinc-500">{copy.sortBy}:</span>
        {(["default", "rank", "energy"] as const).map((k) => (
          <button key={k} type="button" data-testid={`trainee-sort-${k}`} onClick={() => setSort(k)} aria-pressed={sort === k}
            className={`rounded-full px-2.5 py-0.5 ${sort === k ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}>{copy.sorts[k]}</button>
        ))}
        <button type="button" data-testid="trainee-help" onClick={() => setHelp((v) => !v)} aria-expanded={help} aria-label={h.help} title={h.help}
          className={`ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full ${help ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}>
          <IconHelp size={20} duo={false} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {help ? (
          <m.div key="help" data-testid="trainee-help-text" role="note" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", transition: { duration: DUR.panel, ease: EASE.out } }}
            exit={{ opacity: 0, height: 0, transition: { duration: DUR.exit, ease: EASE.in } }} className="mb-2 overflow-hidden">
            <div className="rounded-xl border border-violet-400/30 bg-violet-950/40 p-3 text-xs leading-relaxed text-zinc-200">
              <p>{copy.buildingHint}</p>
              <button type="button" onClick={() => setHelp(false)} className="mt-2 h-9 rounded-full bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-500">{h.helpClose}</button>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
      <ul data-tut="trainee-list" data-testid="trainee-list" className="space-y-2">
        {list.map((t) => (
          <li key={t.id}>
            <TraineeCard trainee={t} copy={copy} open={selected === t.id} onToggle={() => onSelect(selected === t.id ? null : t.id)}
              onActivity={(a) => setGame(setActivity(game, t.id, a))} day={game.day} />
          </li>
        ))}
      </ul>
    </PanelFade>
  );
}

export function TraineeCard({ trainee: t, copy, open, onToggle, onActivity, day }: {
  trainee: Trainee; copy: Copy; open: boolean; onToggle: () => void; onActivity: (a: Activity) => void; day: number;
}) {
  const { locale } = useLanguage();
  const h = getHudCopy(locale);
  const focusLeft = t.focus && t.focus.until >= day ? t.focus.until - day + 1 : 0;
  const rank = rankOf(t.attrs);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);
  const current = t.activity.kind === "train" ? t.activity.attr : t.activity.kind;
  const best = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a));
  const worst = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
  const tired = t.energy < 30;
  const BestIcon = ATTR_ICONS[best];
  const NowIcon = t.activity.kind === "job" ? null : ACTIVITY_ICONS[current as Attr | "rest"];
  const nowText = t.activity.kind === "job" ? copy.onJob(t.activity.daysLeft)
    : t.activity.kind === "rest" ? h.resting : h.training(copy.attrs[t.activity.attr]);

  return (
    <article ref={ref} data-testid="trainee-card" data-trainee-id={t.id} className={`rounded-2xl border p-2.5 transition-colors duration-200 ${open ? "border-[#ff2e88]/60 bg-[#ff2e88]/[0.07]" : "border-white/10 bg-white/[0.04]"}`}>
      <button type="button" data-testid="trainee-toggle" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className="relative shrink-0">
          <Portrait look={t.look} className={`h-14 w-14 rounded-xl bg-violet-500/20 ${tired ? "saturate-50" : ""}`} title={t.name} />
          <span data-testid="trainee-rank" className={`absolute -bottom-1 -left-1 inline-flex min-w-6 justify-center rounded-md px-1 text-[0.7rem] font-black leading-[1.15rem] shadow ring-2 ring-[#120c1f] ${RANK_STYLE[rank]}`}>{rank}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-[0.95rem] font-semibold text-zinc-50">{t.name}</span>
            {tired ? <span className="shrink-0 rounded-full bg-red-500/20 px-1.5 text-xs font-semibold text-red-200">{h.tired}</span> : null}
          </span>
          <span className={`mt-0.5 flex items-center gap-1 text-xs ${t.activity.kind === "job" ? "text-amber-200" : "text-violet-200"}`}>
            {NowIcon ? <NowIcon size={14} duo={false} /> : null}
            <span className="truncate">{nowText}</span>
            {focusLeft && t.focus ? (
              <span className="ml-auto shrink-0 rounded-full bg-emerald-500/20 px-1.5 text-xs font-semibold text-emerald-200">{copy.focusBadge(focusLeft)}</span>
            ) : null}
          </span>
          <span className="mt-1.5 grid grid-cols-2 gap-3">
            <MiniMeter Icon={IconEnergy} label={copy.energy} value={t.energy} color={tired ? "bg-red-400" : "bg-emerald-400"} iconColor={tired ? "text-red-300" : "text-emerald-300"} />
            <MiniMeter Icon={IconMood} label={copy.mood} value={t.mood} color={t.mood < 35 ? "bg-orange-400" : "bg-sky-400"} iconColor={t.mood < 35 ? "text-orange-300" : "text-sky-300"} />
          </span>
        </span>
        <span className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-emerald-400/10 py-1 text-emerald-300" title={`${h.best}: ${copy.attrs[best]}`}>
          <BestIcon size={18} />
          <span className="text-sm font-bold tabular-nums text-emerald-100">{Math.floor(t.attrs[best])}</span>
        </span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          className={`shrink-0 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
      </button>

      {t.activity.kind === "job" ? null : (
        <div data-tut={open ? "activities" : undefined} className="mt-2.5 grid grid-cols-7 gap-1" role="group" aria-label={copy.activity}>
          {(["rest", ...ATTRS] as const).map((a) => {
            const Icon = ACTIVITY_ICONS[a];
            const on = current === a;
            const label = a === "rest" ? copy.rest : copy.train(copy.attrs[a]);
            return (
              <button key={a} type="button" data-testid={`activity-${a}`} title={label} aria-label={label} aria-pressed={on}
                onClick={() => onActivity(a === "rest" ? { kind: "rest" } : { kind: "train", attr: a })}
                className={`relative grid h-11 place-items-center rounded-xl transition-colors duration-150 ${on ? "text-white" : "bg-white/[0.06] text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`}>
                {on ? <m.span layoutId={`ms-act-${t.id}`} transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-xl bg-violet-600 shadow-[inset_0_0_0_1px_rgba(221,214,254,0.55)]" /> : null}
                <span className="relative"><Icon size={22} duo={on} /></span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence initial={false}>
        {open ? (
          <m.div key="details" data-testid="trainee-details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", transition: { duration: DUR.panel, ease: EASE.out } }}
            exit={{ opacity: 0, height: 0, transition: { duration: DUR.exit, ease: EASE.in } }} className="overflow-hidden">
            <div className="mt-3 border-t border-white/10 pt-3">
              <TraitChips traits={traitsOf(t)} copy={copy} className="mb-2.5" hiddenIn={traitsRevealed(t, day) ? 0 : t.joinedDay + TRAIT_REVEAL_DAYS - day} />
              <SkillTiles attrs={t.attrs} copy={copy} best={best} worst={worst} />
              <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400">
                <span>{copy.energy} <b className="tabular-nums text-zinc-200">{Math.round(t.energy)}</b></span>
                <span>{copy.mood} <b className="tabular-nums text-zinc-200">{Math.round(t.mood)}</b></span>
                <span>{copy.age(t.age)}</span>
                <span>{copy.origins[t.origin]}</span>
                <span>{copy.potential} <b className="tabular-nums text-zinc-200">{t.potential}</b></span>
              </p>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}

function MiniMeter({ Icon, label, value, color, iconColor }: { Icon: IconComponent; label: string; value: number; color: string; iconColor: string }) {
  return (
    <span className="flex items-center gap-1.5" title={`${label}: ${Math.round(value)}`}>
      <Icon size={14} duo={false} className={`shrink-0 ${iconColor}`} />
      <span className="sr-only">{label} {Math.round(value)}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <span className={`block h-full origin-left rounded-full transition-transform duration-500 ease-out motion-reduce:transition-none ${color}`} style={{ width: "100%", transform: `scaleX(${value / 100})` }} />
      </span>
    </span>
  );
}
