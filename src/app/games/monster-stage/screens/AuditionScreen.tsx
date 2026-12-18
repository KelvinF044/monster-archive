import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { formatWon } from "../copy";
import { traitsOf, type Candidate, type GameState } from "../engine";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import AttrBars from "../ui/AttrBars";
import RankBadge from "../ui/RankBadge";
import TraitChips from "../ui/TraitChips";
import type { Copy } from "../ui/shared";

/** Audition hall: pick candidates (exactly 3 in the first, free audition). */
export default function AuditionScreen({ game, copy, locale, pickExactly, onHire, onLeave }: {
  game: GameState; copy: Copy; locale: Locale; pickExactly?: number; onHire: (ids: string[]) => void; onLeave?: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const total = game.candidates.filter((c) => picked.includes(c.id)).reduce((sum, c) => sum + c.cost, 0);
  const first = pickExactly !== undefined;
  const canHire = first ? picked.length === pickExactly : picked.length > 0 && total <= game.money;
  const kindLabel = game.auditionKind && game.auditionKind !== "first" ? copy.auditionKinds[game.auditionKind] : "";
  const { play } = useSfx();
  const lineup = game.candidates.map((c) => c.id).join(",");

  // The candidates walk in: one reveal sound per new lineup.
  useEffect(() => {
    if (lineup) play("reveal");
  }, [lineup, play]);

  const toggle = (c: Candidate) => {
    setPicked((list) => {
      if (list.includes(c.id)) return list.filter((id) => id !== c.id);
      if (first && list.length >= (pickExactly ?? 0)) return list;
      return [...list, c.id];
    });
  };

  return (
    <section data-testid="audition-screen" data-first={first ? "true" : undefined} className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="hall" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl text-violet-100 drop-shadow lg:text-3xl">{first ? copy.firstAuditionTitle : copy.auditionTitle(kindLabel)}</h1>
            <p className="text-sm text-zinc-200 drop-shadow">{first ? copy.firstAuditionHint((pickExactly ?? 0) - picked.length) : copy.auditionHint}</p>
          </div>
          <p className="rounded-full bg-black/60 px-3 py-1 text-xs text-zinc-200">{copy.groupProgress(game.trainees.length)}</p>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:auto-rows-fr lg:content-stretch lg:grid-cols-5 lg:overflow-hidden">
          {game.candidates.map((c) => {
            const on = picked.includes(c.id);
            return (
              // A div (not a <button>): iOS Safari did not paint the picture inside a button card.
              <div key={c.id} data-testid="audition-candidate" data-candidate-id={c.id} role="button" tabIndex={0} onClick={() => toggle(c)} aria-pressed={on}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c); } }}
                className={`flex cursor-pointer flex-col rounded-2xl border p-3 text-left transition lg:min-h-0 lg:backdrop-blur ${on ? "border-[#ff2e88] bg-[#2a0f22]/85 ring-2 ring-[#ff2e88]/60" : "border-white/15 bg-black/65 hover:border-violet-400/70"}`}>
                <div className="relative h-56 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-violet-500/30 to-transparent sm:h-64 lg:h-auto lg:min-h-[5rem] lg:flex-1 lg:shrink">
                  <Portrait look={c.look} crop="full" className="block h-full w-full lg:absolute lg:inset-0" title={c.name} />
                  <span className="absolute left-2 top-2"><RankBadge rank={c.rank} /></span>
                  {on ? <span className="absolute right-2 top-2 rounded-full bg-[#ff2e88] px-2 text-xs font-bold">✓</span> : null}
                </div>
                <p className="mt-2 truncate font-semibold">{c.name}</p>
                <p className="text-xs text-zinc-400">{copy.age(c.age)} · {copy.origins[c.origin]} · {copy.potential} <span className="text-zinc-200">{c.potential}</span></p>
                <p className="text-xs font-semibold text-amber-200">{c.cost === 0 ? copy.free : formatWon(c.cost, locale)}</p>
                <TraitChips traits={traitsOf(c)} copy={copy} className="my-1.5" />
                <AttrBars attrs={c.attrs} copy={copy} />
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:justify-end">
          {onLeave ? <button type="button" data-testid="audition-leave" onClick={onLeave} className="rounded-full border border-white/20 bg-black/60 px-5 py-2.5 text-sm text-zinc-200">{copy.leave}</button> : null}
          <button type="button" data-testid="audition-hire" disabled={!canHire} onClick={() => { play("hire", { coversMoney: true }); onHire(picked); }}
            className="rounded-full bg-violet-600 px-8 py-2.5 font-semibold enabled:hover:bg-violet-500 disabled:opacity-50">
            {first ? copy.hire : copy.hireCost(formatWon(total, locale))}
          </button>
        </div>
      </div>
    </section>
  );
}
