import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import type { Copy } from "../../ui/shared";
import { chooseConcept, conceptFit, conceptFixed, CONCEPTS, CONCEPT_ATTRS, debutWork, suggestedConcept, theSeven, type Concept } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import Confetti from "../../fx/Confetti";
import { ATTR_ICONS, IconCheck, IconLock, IconSparkle } from "../../icons";
import { DUR, EASE, SPRING } from "../../motion-tokens";
import { useSfx } from "../../sfx/useSfx";
import ConceptArt, { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import Person from "../road/person";
import { MentorSays, SheetHead } from "../SheetFrame";
import { getDebutExtraCopy } from "./extra-copy";
import { dressReady, Place, Seven, useWide, type Rows } from "./place";
import { Arrow, Gauge, PINK } from "./ui";

/** Bigger than on the wall: here they are the subject. */
const WIDE: Rows = [[27, 47, 1], [38.500, 23, 0.84], [86, 29, 0.84], [14, 29, 0.84], [73, 47, 1], [50, 49, 1.06], [61.500, 23, 0.84]];
const PHONE: Rows = [[20, 52, 1], [36.500, 22, 0.88], [87, 27, 0.88], [13, 27, 0.88], [80, 52, 1], [50, 55, 1.08], [63.500, 22, 0.88]];

/**
 * Five scenes to walk into. Looking at one changes the light, the things and the clothes of the seven at once; nothing is
 * decided until the big button. Arrow keys, a tap on a scene, or a swipe over the seven on the phone.
 */
export default function ConceptChooser({ game, setGame, copy, locale, onBack, onClose }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onBack: () => void; onClose: () => void }) {
  const c = getDebutCopy(locale).concept, x = getDebutExtraCopy(locale), { play } = useSfx(), wide = useWide();
  const chosen = debutWork(game).concept ?? null, fixed = conceptFixed(game), best = suggestedConcept(game);
  const [look, setLook] = useState<Concept>(chosen ?? best), [worn, setWorn] = useState<Concept | null>(chosen), [party, setParty] = useState(0);
  const faces = useMemo(() => theSeven(game).map((t) => faceOf(t.look)), [game]);
  // The light changes at once, the clothes when their pictures are ready; the next scenes load quietly after it.
  useEffect(() => {
    let gone = false;
    void dressReady(faces, look).then(() => {
      if (gone) return;
      setWorn(look);
      const at = CONCEPTS.indexOf(look);
      void dressReady(faces, CONCEPTS[(at + 1) % 5]).then(() => (gone ? undefined : dressReady(faces, CONCEPTS[(at + 4) % 5])));
    });
    return () => { gone = true; };
  }, [look, faces]);
  const see = (k: Concept) => { if (k !== look) { play("tick"); setLook(k); } };
  const turn = (by: number) => see(CONCEPTS[(CONCEPTS.indexOf(look) + by + 5) % 5]);
  const swipe = useRef<number | null>(null);
  const t = c.list[look], p = CONCEPT_LOOK[look], fit = conceptFit(game, look), mine = chosen === look;
  const choose = () => { play("stamp"); setGame(chooseConcept(game, look)); setParty((n) => n + 1); };
  return (
    <>
      <Place concept={look} dim="bg-[linear-gradient(rgba(16,6,40,0.6),transparent_24%,transparent_50%,rgba(16,6,40,0.72))] lg:bg-[linear-gradient(90deg,rgba(16,6,40,0.72),transparent_36%,transparent_66%,rgba(16,6,40,0.7)),linear-gradient(transparent_68%,rgba(16,6,40,0.8))]" />
      <Seven game={game} concept={worn} rows={wide ? WIDE : PHONE} half={wide ? "min(16cqh, 9.4cqw)" : "min(13cqh, 10cqw)"} loose={wide} expression={party ? "excited" : undefined} className="inset-x-0 bottom-[39%] h-[39%] lg:bottom-[21.500%] lg:left-[24%] lg:right-[20%] lg:h-[69%]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[43%] top-[22%] touch-pan-y lg:hidden" onPointerDown={(e) => { swipe.current = e.clientX; }} onPointerUp={(e) => { const from = swipe.current; swipe.current = null; if (from !== null && Math.abs(e.clientX - from) > 40) turn(e.clientX < from ? 1 : -1); }} />
      <SheetHead title={c.title} hint={<span className="[@media(max-height:700px)]:hidden lg:!inline">{fixed ? c.fixed : c.hint}</span>} onClose={onClose}><BackChip onBack={onBack} label={getDebutCopy(locale).single.back} /></SheetHead>
      {party ? <Confetti key={party} originY={46} /> : null}

      {/* What this scene is. */}
      <AnimatePresence mode="wait" initial={false}>
        <m.div key={look} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="relative z-10 px-3 pt-1 lg:absolute lg:left-[1.8%] lg:top-[17%] lg:w-[22.500%] lg:p-0" data-testid="debut-concept-now" data-concept={look}>
          <h3 className="font-display text-[2.6rem] font-normal leading-none lg:text-[4.6rem]" style={{ color: p.pale, textShadow: `0.16rem 0.16rem 0 ${p.ink}, 0 0 1.6rem ${p.wall}` }}>{t.name}</h3>
          <p className="mt-1 text-[0.95rem] font-semibold leading-snug text-white [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:mt-3 lg:text-2xl">{t.line}</p>
          <p className="mt-3 hidden text-lg leading-snug text-zinc-100 [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:block">{t.look}</p>
          <p className="mt-3 hidden text-lg leading-snug text-[#ffe9a3] [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:block">{t.fans}</p>
        </m.div>
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 z-10 flex h-[43%] flex-col justify-end gap-2.5 bg-[linear-gradient(transparent,rgba(22,9,50,0.96)_11%)] px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] lg:h-auto lg:bg-none lg:px-[1.8%] lg:pb-[1.8%]">
        <div className="min-h-0 lg:absolute lg:bottom-[calc(100%+0.4rem)] lg:right-[1.8%] lg:w-[21%]">
          {/* How it fits the seven. */}
          <div className="relative rounded-2xl border-[3px] border-[#160c28] bg-[#1d0f3a]/92 p-2.5 shadow-[0_0.7rem_1.6rem_rgba(6,0,20,0.5)] lg:p-4">
            <Gauge testId="debut-concept-fit" value={fit} label={c.fit} />
            <span className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold text-white lg:mt-3 lg:text-base"><span className="text-zinc-300">{x.asks}</span>{CONCEPT_ATTRS[look].map((a) => { const Icon = ATTR_ICONS[a]; return <span key={a} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5"><Icon size={16} duo={false} />{copy.attrs[a]}</span>; })}{look === best ? <span className="ms-badge absolute -top-4 left-3 inline-flex lg:static lg:ml-auto items-center gap-1 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-2.5 py-0.5 text-[#4a3000]"><IconSparkle size={14} duo={false} />{c.suggested}</span> : null}</span>
            <p className="mt-2 text-xs leading-snug text-[#ffe9a3] lg:hidden [@media(max-height:700px)]:hidden">{t.fans}</p>
          </div>
          {mine ? <MentorSays className="mt-2.5 hidden lg:flex lg:[&>div]:text-base">{t.mentor}</MentorSays> : null}
        </div>
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-end lg:gap-[1.6%]">
          {/* The five scenes, like doors. */}
          <div role="radiogroup" aria-label={c.title} className="grid flex-1 grid-cols-5 gap-1.5 lg:gap-3" onKeyDown={(e) => { const by = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!by) return; e.preventDefault(); turn(by); const list = e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]"); list[(CONCEPTS.indexOf(look) + by + 5) % 5]?.focus(); }}>
            {CONCEPTS.map((k, i) => {
              const on = k === look, q = CONCEPT_LOOK[k], face = faces[[5, 0, 4, 2, 6][i]] ?? faces[0];
              return (
                <m.button key={k} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-testid={`debut-concept-${k}`} aria-label={x.lookAt(c.list[k].name)} onClick={() => see(k)} animate={{ y: on ? -8 : 0, transition: SPRING.pop }}
                  className={`group relative block h-[5.4rem] min-w-0 overflow-hidden rounded-xl border-[3px] text-left shadow-[0_0.6rem_1.2rem_rgba(6,0,20,0.55)] lg:h-[clamp(7rem,21dvh,15rem)] lg:rounded-2xl lg:border-4 ${on ? "border-white" : "border-[#160c28] brightness-[0.82] hover:brightness-100"}`}>
                  <span aria-hidden="true" className="absolute inset-0 block transition-transform duration-500 group-hover:scale-110"><ConceptArt concept={k} /></span>
                  <span aria-hidden="true" className="absolute inset-0 block [container-type:size]"><Person face={face} outfit={k} expression={on ? "excited" : "happy"} y={46} half="min(22cqh, 26cqw)" /></span>
                  <span className="absolute inset-x-0 bottom-0 block truncate px-0 py-1 text-center lg:tracking-normal font-display text-xs font-normal leading-tight tracking-tight lg:py-1.5 lg:text-2xl" style={{ background: on ? "#ffffff" : `${q.ink}e6`, color: on ? "#2a1636" : "#ffffff" }}>{c.list[k].name}</span>
                  {chosen === k ? <span className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-[#160c28] bg-emerald-600 text-white lg:h-9 lg:w-9"><IconCheck size={16} strokeWidth={3.400} /></span> : null}
                </m.button>
              );
            })}
          </div>
          <div className="lg:w-[21%] lg:shrink-0 lg:self-end">
            {fixed ? <p className="flex min-h-14 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#ffe9a3] px-4 text-center text-sm font-bold leading-tight text-[#4a3000] lg:text-base"><IconLock size={18} duo={false} className="shrink-0" />{c.fixed}</p>
              : mine ? <button type="button" data-testid="debut-concept-done" onClick={onBack} className={`${PINK} w-full !bg-emerald-700 !shadow-none enabled:hover:!bg-emerald-600`}><IconCheck size={22} strokeWidth={3.200} />{c.chosen}<Arrow /></button>
                : <button type="button" data-testid="debut-concept-choose" onClick={choose} className={`${PINK} w-full`}>{c.choose}</button>}
          </div>
        </div>
      </div>
    </>
  );
}

/** Back to the wall, beside the way out. */
export const BackChip = ({ onBack, label }: { onBack: () => void; label: string }) => (
  <button type="button" data-testid="debut-back-room" onClick={onBack} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3.5 text-sm font-bold text-white hover:bg-black/85 lg:h-12 lg:px-5 lg:text-base"><Arrow back className="h-4 w-4" />{label}</button>
);
