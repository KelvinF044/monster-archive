"use client";

import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { haptic } from "@/lib/app/native";
import type { Answer, Question } from "@/lib/which-member/quiz";

/** Time the chosen answer stays marked before the next question. */
const PAUSE = 260;
const option = "rounded-2xl border-2 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400";
const look = (on: boolean) => (on ? "border-hot bg-hot/20 text-white" : "border-white/12 bg-white/[0.05] text-zinc-100 hover:border-fuchsia-300/60 hover:bg-white/10");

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
    <section className="mx-auto mt-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-hot" style={{ width: `${(number / count) * 100}%` }} /></div>
        <p className="shrink-0 text-xs font-bold text-zinc-300">{number}/{count}</p>
      </div>
      <h2 ref={title} tabIndex={-1} className="mt-7 text-3xl leading-tight outline-none sm:text-4xl">{t.pick(question.ask)}</h2>
      {question.kind === "habit" ? (
        <div className="mt-6 grid gap-3">
          {question.options.map(({ member, text }) => (
            <button key={member} type="button" data-testid="quiz-option" aria-pressed={chosen === member} onClick={() => choose(member)} className={`${option} ${look(chosen === member)} min-h-15 px-5 py-3.5 text-left text-base leading-6`}>{t.pick(text)}</button>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3">
          {([["left", -2, -1], ["right", 2, 1]] as const).map(([side, much, little]) => (
            <div key={side} className="flex flex-col gap-3">
              <p id={`quiz-${side}`} className="flex flex-1 items-center justify-center rounded-2xl bg-white/[0.05] px-3 py-6 text-center text-base font-semibold leading-6 text-white sm:min-h-36 sm:text-lg">{t.pick(question[side])}</p>
              {([[much, t("Muito eu", "So me")], [little, t("Um pouco", "A little")]] as const).map(([value, label]) => (
                <button key={value} id={`quiz-${value}`} type="button" data-testid="quiz-option" aria-pressed={chosen === value} aria-labelledby={`quiz-${side} quiz-${value}`} onClick={() => choose(value)} className={`${option} ${look(chosen === value)} min-h-13 px-3 text-center text-sm`}>{label}</button>
              ))}
            </div>
          ))}
        </div>
      )}
      <button type="button" disabled={chosen !== null} onClick={onBack} className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-purple-400">← {t("Voltar", "Back")}</button>
    </section>
  );
}
