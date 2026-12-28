"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { haptic } from "@/lib/app/native";
import type { Answer, Question } from "@/lib/which-member/quiz";

/** Time the chosen answer stays marked before the next question. */
const PAUSE = 260;
const option = "rounded-2xl border-2 font-semibold text-white transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400";
const look = (on: boolean) => (on ? "border-hot bg-hot/25" : "border-white/15 bg-white/[0.06] hover:border-fuchsia-300/60 hover:bg-white/10");

export default function QuizQuestion({ question, number, count, onAnswer, onBack }: { question: Question; number: number; count: number; onAnswer: (answer: Answer) => void; onBack: () => void }) {
  const { t } = useLanguage();
  const [chosen, setChosen] = useState<Answer | null>(null);
  const title = useRef<HTMLHeadingElement>(null);

  // The button of the last question is gone: the keyboard and the screen reader continue from the new one.
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);

  function choose(answer: Answer) {
    if (chosen !== null) return;
    haptic();
    setChosen(answer);
    window.setTimeout(() => onAnswer(answer), PAUSE);
  }

  return (
    <section className="mt-5 lg:rounded-3xl lg:border lg:border-white/12 lg:bg-night/75 lg:p-8 lg:shadow-2xl lg:shadow-black/50 lg:backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-hot" style={{ width: `${(number / count) * 100}%` }} /></div>
        <p className="shrink-0 text-xs font-bold text-zinc-200">{number}/{count}</p>
      </div>
      <h2 ref={title} tabIndex={-1} className="mt-6 text-3xl leading-tight outline-none sm:text-4xl">{t.pick(question.ask)}</h2>
      {question.kind === "habit" ? (
        <div className="mt-6 grid gap-3">
          {question.options.map(({ member, text }) => (
            <button key={member} type="button" data-testid="quiz-option" aria-pressed={chosen === member} onClick={() => choose(member)} className={`${option} ${look(chosen === member)} min-h-15 px-5 py-3.5 text-left text-base leading-6`}>{t.pick(text)}</button>
          ))}
        </div>
      ) : (
        <>
          <p className="mt-2 text-[15px] leading-6 text-zinc-300">{t("Toque no que mais combina com você.", "Tap the one that is more like you.")}</p>
          <div className="relative mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
            {([["left", -1, "#a78bfa"], ["right", 1, "#ff2e88"]] as const).map(([side, value, tone]) => (
              <button key={side} type="button" data-testid="quiz-option" aria-pressed={chosen === value} onClick={() => choose(value)} style={{ "--tone": tone } as CSSProperties}
                className={`${option} quiz-choice ${chosen === value ? "is-on" : ""} flex min-h-32 items-center justify-center px-6 py-7 text-center text-lg leading-7 sm:min-h-48 sm:text-xl`}>{t.pick(question[side])}</button>
            ))}
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-night text-xs font-bold text-zinc-200">{t("ou", "or")}</span>
          </div>
        </>
      )}
      <button type="button" disabled={chosen !== null} onClick={onBack} className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-purple-400">← {t("Voltar", "Back")}</button>
    </section>
  );
}
