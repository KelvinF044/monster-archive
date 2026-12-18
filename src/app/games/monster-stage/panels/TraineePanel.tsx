import { useEffect, useRef, useState } from "react";

import {
  ATTRS, TRAIT_REVEAL_DAYS, rankOf, setActivity, traitsOf, traitsRevealed,
  type Activity, type GameState, type Trainee,
} from "../engine";
import Portrait from "../portrait";
import AttrBars from "../ui/AttrBars";
import Meter from "../ui/Meter";
import RankBadge from "../ui/RankBadge";
import TraitChips from "../ui/TraitChips";
import { ACT_ICON, type Copy } from "../ui/shared";

/** Trainees tab: sortable list, each card with energy, mood, activity picker and attributes. */
export default function TraineePanel({ game, setGame, copy, selected, onSelect }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; selected: string | null; onSelect: (id: string | null) => void;
}) {
  const [sort, setSort] = useState<"default" | "rank" | "energy">("default");
  if (!game.trainees.length) return <p className="text-sm text-zinc-400">{copy.noTrainees}</p>;
  const avg = (t: Trainee) => ATTRS.reduce((sum, a) => sum + t.attrs[a], 0);
  const list = [...game.trainees].sort((a, b) => (sort === "rank" ? avg(b) - avg(a) : sort === "energy" ? a.energy - b.energy : 0));
  return (
    <div>
      <p className="mb-2 text-xs text-zinc-400">{copy.buildingHint}</p>
      <div className="mb-2 flex items-center gap-1 text-xs" role="group" aria-label={copy.sortBy}>
        <span className="mr-1 text-zinc-500">{copy.sortBy}:</span>
        {(["default", "rank", "energy"] as const).map((k) => (
          <button key={k} type="button" data-testid={`trainee-sort-${k}`} onClick={() => setSort(k)} aria-pressed={sort === k}
            className={`rounded-full px-2.5 py-0.5 ${sort === k ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}>{copy.sorts[k]}</button>
        ))}
      </div>
      <ul data-tut="trainee-list" data-testid="trainee-list" className="space-y-2">
        {list.map((t) => (
          <li key={t.id}>
            <TraineeCard trainee={t} copy={copy} open={selected === t.id} onToggle={() => onSelect(selected === t.id ? null : t.id)}
              onActivity={(a) => setGame(setActivity(game, t.id, a))} day={game.day} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TraineeCard({ trainee: t, copy, open, onToggle, onActivity, day }: {
  trainee: Trainee; copy: Copy; open: boolean; onToggle: () => void; onActivity: (a: Activity) => void; day: number;
}) {
  const focusLeft = t.focus && t.focus.until >= day ? t.focus.until - day + 1 : 0;
  const rank = rankOf(t.attrs);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);
  const current = t.activity.kind === "train" ? t.activity.attr : t.activity.kind;
  const strongest = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a));
  const weakest = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));

  return (
    <article ref={ref} data-testid="trainee-card" data-trainee-id={t.id} className={`rounded-xl border p-2 ${open ? "border-[#ff2e88]/70 bg-[#ff2e88]/10" : "border-white/10 bg-white/5"}`}>
      <button type="button" data-testid="trainee-toggle" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 text-left">
        <Portrait look={t.look} className="h-14 w-14 shrink-0 rounded-lg bg-violet-500/20" title={t.name} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5"><RankBadge rank={rank} /><span className="truncate text-sm font-semibold">{t.name}</span>
            {focusLeft && t.focus ? <span className="ml-auto shrink-0 rounded bg-emerald-500/20 px-1.5 text-[0.6rem] text-emerald-200">{ACT_ICON[t.focus.attr]} {copy.focusBadge(focusLeft)}</span> : null}</span>
          <span className="mt-1 grid grid-cols-2 gap-2">
            <Meter label={copy.energy} value={t.energy} color={t.energy < 30 ? "bg-red-400" : "bg-emerald-400"} />
            <Meter label={copy.mood} value={t.mood} color={t.mood < 35 ? "bg-orange-400" : "bg-sky-400"} />
          </span>
        </span>
      </button>
      {t.activity.kind === "job" ? (
        <p className="mt-2 rounded-lg bg-amber-400/15 px-3 py-1 text-xs text-amber-200">{copy.onJob(t.activity.daysLeft)}</p>
      ) : (
        <div data-tut={open ? "activities" : undefined} className="mt-2 grid grid-cols-7 gap-1" role="group" aria-label={copy.activity}>
          {(["rest", ...ATTRS] as const).map((a) => {
            const label = a === "rest" ? copy.rest : copy.train(copy.attrs[a]);
            return (
              <button key={a} type="button" data-testid={`activity-${a}`} title={label} aria-label={label} aria-pressed={current === a}
                onClick={() => onActivity(a === "rest" ? { kind: "rest" } : { kind: "train", attr: a })}
                className={`rounded-lg py-1 text-base leading-none ${current === a ? "bg-violet-600 ring-1 ring-violet-300" : "bg-black/30 hover:bg-white/10"}`}>
                {ACT_ICON[a]}
              </button>
            );
          })}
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
