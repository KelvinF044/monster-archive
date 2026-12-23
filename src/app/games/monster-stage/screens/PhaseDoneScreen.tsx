import * as m from "motion/react-m";

import type { CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getFeedbackCopy } from "../content/feedback-copy";
import { formatWon } from "../copy";
import type { GameState } from "../engine";
import Confetti from "../fx/Confetti";
import { SPRING } from "../motion-tokens";
import { startPhase1 } from "../phase1";
import { getPhase1Copy } from "../phase1-copy";
import Portrait from "../portrait";
import type { Copy } from "../ui/shared";
import Place from "./scene/Place";

/** End of Fase 0: the hill at sunrise with everybody who signed so far, the summary and the door to Fase 1. */
export default function PhaseDoneScreen({ game, setGame, copy, locale, reset, openFeedback }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void; openFeedback?: () => void;
}) {
  // On phones they stand close, one shoulder behind the other.
  const c = getPhase1Copy(locale), n = game.trainees.length, close = { "--close": `${-Math.max(0, (34 * n - 100) / (2 * n))}%` } as CSSProperties;
  return (
    <section data-testid="phase-done" className="relative flex min-h-0 flex-1 flex-col overflow-hidden supports-[overflow:clip]:overflow-clip">
      <Place id="sunrise" air={["shimmer"]} />
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(24,6,44,0.92),rgba(40,10,60,0.2)_60%,rgba(20,6,40,0.55))]" />
      <Confetti delay={0.5} originY={45} />
      <div className="relative flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 pb-6 pt-6 text-center lg:pt-10 short:pt-5">
        <m.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} className="font-display text-[2.3rem] font-normal leading-none text-white [text-shadow:0_3px_0_#160c28,0_4px_18px_#000] lg:text-[3.8rem] short:text-[2.8rem]">{c.doneTitle}</m.h1>
        <p className="mt-3 max-w-[38rem] text-base font-semibold leading-snug text-white [text-shadow:0_1px_6px_#000] lg:text-xl short:text-lg">{c.doneText}</p>
        {/* Everybody who believed in a small agency, shoulder to shoulder. */}
        <div className="mt-auto flex w-full max-w-[72rem] items-end justify-center pt-4">
          {game.trainees.map((t, i) => (
            <m.span key={t.id} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.25 + i * 0.07 } }} className="block h-[30dvh] w-[34%] shrink-0 [margin-inline:var(--close)] lg:mx-[-1.6%] lg:h-[42dvh] lg:w-auto lg:min-w-0 lg:max-w-[13rem] lg:flex-1 short:h-[36dvh]" style={{ ...close, zIndex: i % 2 }}>
              <span className="ms-breathe block h-full w-full" style={{ animationDelay: `${-i * 0.6}s` }}><Portrait look={t.look} crop="full" cutout expression={i % 2 ? "excited" : "happy"} title={t.name} className="h-full w-full !object-contain !object-bottom" /></span>
            </m.span>
          ))}
        </div>
        <div className="relative z-10 w-full max-w-[44rem] rounded-3xl border-[3px] border-[#160c28] bg-[#1b0f33]/95 p-4 shadow-[0_5px_0_#160c28] lg:p-5">
          <p className="text-base font-semibold text-[#ffd9ea] lg:text-lg">{copy.summary(game.trainees.length, formatWon(game.money, locale), game.fans)}</p>
          <button type="button" data-testid="phase1-start" onClick={() => setGame(startPhase1(game))} className="mt-3 min-h-12 w-full rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-5 text-lg font-extrabold text-white shadow-[0_3px_0_#160c28] hover:bg-[#f02a86] lg:min-h-14">{c.start} ▸</button>
          <div className="mt-2 flex flex-wrap justify-center gap-x-4">
            {openFeedback ? <button type="button" data-testid="phase-done-feedback" onClick={openFeedback} className="min-h-11 px-3 text-[0.95rem] font-bold text-[#ffe27a] underline underline-offset-4">{getFeedbackCopy(locale).open}</button> : null}
            <button type="button" data-testid="phase-done-new-game" onClick={reset} className="min-h-11 px-3 text-[0.95rem] font-bold text-zinc-200 underline underline-offset-4">{copy.newGame}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
