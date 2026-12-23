import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getP5Copy } from "../content/p5-copy";
import { getFacilitiesCopy } from "../content/facilities-copy";
import {
  ATTRS, ROSTER_MAX, TRAIT_REVEAL_DAYS, isDebuting, rankOf, releaseTrainee, reserveIds, setActivity, trainedAttr, traitsOf, traitsRevealed,
  type Activity, type Attr, type GameState, type Trainee,
} from "../engine";
import { positionOf, type Position } from "../final";
import { ConfirmModal } from "../proposal";
import { getR4Copy } from "../r4-copy";
import { getR4ExtraCopy } from "../r4-extra-copy";
import { expressionOf } from "../expressions";
import Portrait from "../portrait";
import { getHudCopy } from "../hud/hud-copy";
import { ACTIVITY_ICONS, ATTR_ICONS, IconBoard, IconCalendar, IconEnergy, IconHelp, IconMood, IconSparkle, IconTrainees, type IconComponent } from "../icons";
import { DUR, EASE } from "../motion-tokens";
import { planOf, routineOf, weekdayOf } from "../routine";
import RoutineBar from "../sheets/RoutineBar";
import { fill } from "../sheets/scene-lines";
import { getSheetCopy } from "../sheets/sheet-copy";
import type { Sheet } from "../sheets/Sheets";
import { givenName } from "../stage/cast";
import { getP5StageCopy, trainingBlock } from "../stage/p5-stage-copy";
import MoodScene from "./MoodScene";
import PanelFade from "../ui/PanelFade";
import SkillTiles from "../ui/SkillTiles";
import TraitChips from "../ui/TraitChips";
import { RANK_STYLE, type Copy } from "../ui/shared";

/** Trainees tab: sortable list, each card with energy, mood, activity picker and attributes. */
export default function TraineePanel({ game, setGame, copy, selected, onSelect, onToast, onOpen }: {
  onOpen: (sheet: Sheet) => void;
  game: GameState; setGame: (g: GameState) => void; copy: Copy; selected: string | null; onSelect: (id: string | null) => void;
  /** R4: shows a toast in the hub (farewell after a contract ends). */
  onToast?: (text: string) => void;
}) {
  const [sort, setSort] = useState<"default" | "rank" | "energy">("default");
  const [help, setHelp] = useState(false);
  const [releasing, setReleasing] = useState<Trainee | null>(null);
  const { locale } = useLanguage();
  const h = getHudCopy(locale);
  const r4 = getR4Copy(locale);
  if (!game.trainees.length) return <p className="text-sm text-zinc-400">{copy.noTrainees}</p>;
  const reserves = reserveIds(game);
  const confirmRelease = () => {
    if (!releasing) return;
    const next = releaseTrainee(game, releasing.id);
    if (next !== game) {
      setGame(next);
      onSelect(null);
      onToast?.(r4.releaseFarewell(releasing.name));
    }
    setReleasing(null);
  };
  const avg = (t: Trainee) => ATTRS.reduce((sum, a) => sum + t.attrs[a], 0);
  const list = [...game.trainees].sort((a, b) => (sort === "rank" ? avg(b) - avg(a) : sort === "energy" ? a.energy - b.energy : 0));
  return (
    <PanelFade>
      <RoutineBar game={game} locale={locale} onOpen={onOpen} />
      <div className="mb-2 flex items-center gap-1 text-xs" role="group" aria-label={copy.sortBy}>
        <span data-testid="roster-count" className="mr-2 shrink-0 whitespace-nowrap rounded-full bg-white/5 px-2 py-0.5 font-semibold tabular-nums text-zinc-200">{r4.rosterCount(game.trainees.length, ROSTER_MAX)}</span>
        <span className="sr-only">{copy.sortBy}:</span>
        {(["default", "rank", "energy"] as const).map((k) => (
          <button key={k} type="button" data-testid={`trainee-sort-${k}`} onClick={() => setSort(k)} aria-pressed={sort === k}
            className={`relative rounded-full px-2.5 py-0.5 before:absolute before:inset-x-0 before:-inset-y-3 max-lg:px-3 max-lg:py-1 ${sort === k ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}>{copy.sorts[k]}</button>
        ))}
        <button type="button" data-testid="trainee-help" onClick={() => setHelp((v) => !v)} aria-expanded={help} aria-label={h.help} title={h.help}
          className={`ml-auto grid h-11 w-11 shrink-0 lg:h-9 lg:w-9 place-items-center rounded-full ${help ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}>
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
              onActivity={(a) => setGame(setActivity(game, t.id, a))} day={game.day}
              reserve={reserves.includes(t.id)} onRelease={() => setReleasing(t)} plan={planStatus(game, t)} building={game.building} position={positionOf(game, t.id)} debuting={isDebuting(game, t.id)} blocked={trainingBlock(game, t.id, locale)} />
          </li>
        ))}
      </ul>
      {releasing ? (
        <ConfirmModal title={r4.releaseButton} text={r4.releaseConfirm(releasing.name)} yes={r4.releaseButton} no={copy.cancel}
          yesTestId="release-confirm-yes" onYes={confirmRelease} onNo={() => setReleasing(null)} />
      ) : null}
    </PanelFade>
  );
}

/** Does she follow the week on the fridge today? Null: there is no plan, or she is out on a job. */
function planStatus(game: GameState, t: Trainee): "plan" | "changed" | null {
  const block = planOf(game, t.id)?.[weekdayOf(game.day)], a = t.activity;
  if (!block || a.kind === "job") return null;
  if (routineOf(game).byHand[t.id] === game.day) return "changed";
  return (block.kind === a.kind && trainedAttr(a) === ("attr" in block ? block.attr : null)) || (block.kind === "job" && a.kind === "rest") ? "plan" : "changed";
}

export function TraineeCard({ trainee: t, copy, open, onToggle, onActivity, day, reserve = false, onRelease, plan = null, building, position = null, debuting = false, blocked = null }: {
  /** P5: her place in the debut group, once the seven are chosen. */
  position?: Position | null;
  building?: GameState["building"];
  /** P2: follows the weekly plan today, or was changed. */
  plan?: "plan" | "changed" | null;
  trainee: Trainee; copy: Copy; open: boolean; onToggle: () => void; onActivity: (a: Activity) => void; day: number;
  /** R4: outside the 7 who debut (see reserveIds). */
  reserve?: boolean;
  /** R4: opens the "End contract" confirmation. */
  onRelease?: () => void;
  /** P5: one of the seven of the debut: her contract stays. */
  debuting?: boolean;
  /** P5: why she cannot train today (a day off of the story), or null. */
  blocked?: string | null;
}) {
  const { locale } = useLanguage();
  const h = getHudCopy(locale);
  const r4 = getR4Copy(locale), positions = getP5Copy(locale).positions;
  const focusLeft = t.focus && t.focus.until >= day ? t.focus.until - day + 1 : 0;
  const rank = rankOf(t.attrs);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);
  const current = trainedAttr(t.activity) ?? t.activity.kind;
  const f = getFacilitiesCopy(locale), x = getSheetCopy(locale);
  const With = t.activity.kind === "group" ? IconTrainees : t.activity.kind === "class" ? IconBoard : null;
  const best = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a));
  const worst = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
  const tired = t.energy < 30;
  const BestIcon = ATTR_ICONS[best];
  const NowIcon = t.activity.kind === "job" ? null : ACTIVITY_ICONS[current as Attr | "rest"];
  const nowText = t.activity.kind === "job" ? copy.onJob(t.activity.daysLeft)
    : t.activity.kind === "rest" ? h.resting : (t.activity.kind === "group" ? x.together : t.activity.kind === "class" ? x.lesson : h.training)(copy.attrs[t.activity.attr]);

  return (
    <article ref={ref} data-testid="trainee-card" data-trainee-id={t.id} className={`rounded-2xl border p-2.5 transition-colors duration-200 ${open ? "border-[#ff2e88]/60 bg-[#ff2e88]/[0.07]" : "border-white/10 bg-white/[0.04]"}`}>
      <button type="button" data-testid="trainee-toggle" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className="relative shrink-0">
          <Portrait look={t.look} expression={expressionOf(t)} className={`h-14 w-14 rounded-xl bg-violet-500/20 ${tired ? "saturate-50" : ""}`} title={t.name} />
          <span data-testid="trainee-rank" className={`absolute -bottom-1 -left-1 inline-flex min-w-6 justify-center rounded-md px-1 text-[0.7rem] font-black leading-[1.15rem] shadow ring-2 ring-[#120c1f] ${RANK_STYLE[rank]}`}>{rank}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="max-w-full truncate text-[0.95rem] font-semibold text-zinc-50">{t.name}</span>
            {plan ? (
              <span data-testid="trainee-plan" data-plan={plan} title={plan === "changed" ? fill(f.planner.todayOnly, { n: givenName(t) }) : f.planner.repeats} className={`flex shrink-0 items-center gap-1 rounded-full px-1.5 text-[0.7rem] font-semibold leading-5 ${plan === "plan" ? "h-5" : ""} ${plan === "plan" ? "bg-[#8fd6c8]/20 text-[#a5ebdd]" : "bg-amber-400/20 text-amber-200"}`}>
                <IconCalendar size={13} duo={false} />{plan === "plan" ? <span className="sr-only">{x.onPlan}</span> : x.changedToday}
              </span>
            ) : null}
            {position ? <span data-testid="trainee-position" data-position={position} title={positions[position].what} className="flex shrink-0 items-center gap-1 rounded-full bg-[#ffe27a] px-2 text-xs font-extrabold text-[#3a2400]"><IconSparkle size={12} duo={false} />{positions[position].name}</span> : null}
            {tired ? <span className="shrink-0 rounded-full bg-red-500/20 px-1.5 text-xs font-semibold text-red-200">{h.tired}</span> : null}
            {reserve ? <span data-testid="reserve-label" title={r4.reserveHint} className="shrink-0 rounded-full bg-sky-500/20 px-1.5 text-xs font-semibold text-sky-200">{r4.reserveLabel}</span> : null}
          </span>
          <span className={`mt-0.5 flex items-center gap-1 text-xs ${t.activity.kind === "job" ? "text-amber-200" : "text-violet-200"} ${With ? "!text-[#ff9cc9]" : ""}`}>
            {With ? <With size={15} duo={false} /> : NowIcon ? <NowIcon size={14} duo={false} /> : null}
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
                disabled={a !== "rest" && Boolean(blocked)}
                className={`relative grid h-11 disabled:opacity-40 place-items-center rounded-xl transition-colors duration-150 ${on ? "text-white" : "bg-white/[0.06] text-zinc-300 hover:bg-white/10 hover:text-zinc-100"}`}>
                {on ? <m.span layoutId={`ms-act-${t.id}`} transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-xl bg-violet-600 shadow-[inset_0_0_0_1px_rgba(221,214,254,0.55)]" /> : null}
                <span className="relative"><Icon size={22} duo={on} /></span>
                {on && With ? <span aria-hidden="true" className="absolute -right-1 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#ff2e88] text-white ring-2 ring-[#120c1f]"><With size={12} duo={false} /></span> : null}
              </button>
            );
          })}
          {blocked ? <p role="status" data-testid="trainee-day-off" className="col-span-7 text-xs text-amber-200">{blocked}</p> : null}
        </div>
      )}

      <AnimatePresence initial={false}>
        {open ? (
          <m.div key="details" data-testid="trainee-details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", transition: { duration: DUR.panel, ease: EASE.out } }}
            exit={{ opacity: 0, height: 0, transition: { duration: DUR.exit, ease: EASE.in } }} className="overflow-hidden">
            <div className="mt-3 border-t border-white/10 pt-3">
              <MoodScene trainee={t} building={building} />
              <TraitChips traits={traitsOf(t)} copy={copy} className="mb-2.5" hiddenIn={traitsRevealed(t, day) ? 0 : t.joinedDay + TRAIT_REVEAL_DAYS - day} />
              <SkillTiles attrs={t.attrs} copy={copy} best={best} worst={worst} />
              <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400">
                <span>{copy.energy} <b className="tabular-nums text-zinc-200">{Math.round(t.energy)}</b></span>
                <span>{copy.mood} <b className="tabular-nums text-zinc-200">{Math.round(t.mood)}</b></span>
                <span>{copy.age(t.age)}</span>
                <span>{copy.origins[t.origin]}</span>
                <span>{copy.potential} <b className="tabular-nums text-zinc-200">{t.potential}</b></span>
              </p>
              {reserve ? <p className="mt-2 text-xs text-sky-200/90">{r4.reserveHint}</p> : null}
              {onRelease ? (
                <div className="mt-3 flex justify-end">
                  <button type="button" data-testid="release-contract" onClick={onRelease} disabled={t.activity.kind === "job" || debuting}
                    title={debuting ? getP5StageCopy(locale).locks.contract : t.activity.kind === "job" ? getR4ExtraCopy(locale).releaseOnJob : undefined}
                    className="h-9 rounded-full border border-red-400/40 px-4 text-xs font-semibold text-red-200 enabled:hover:bg-red-500/10 disabled:opacity-40">{r4.releaseButton}</button>
                </div>
              ) : null}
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
