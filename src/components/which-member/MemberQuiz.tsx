"use client";

import { useState } from "react";

import ItemPicture from "@/components/fan-image/ItemPicture";
import { useLanguage } from "@/components/LanguageProvider";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import Link from "@/components/SiteLink";
import QuizBackdrop from "@/components/which-member/QuizBackdrop";
import QuizQuestion from "@/components/which-member/QuizQuestion";
import QuizResult from "@/components/which-member/QuizResult";
import { haptic } from "@/lib/app/native";
import type { RankingItem } from "@/lib/ranking/items";
import { countResult } from "@/lib/which-member/count";
import { QUIZ_PHOTOS, withQuizPhoto } from "@/lib/which-member/photos";
import { drawQuestions, QUIZ_LENGTH, quizResult, type Answer, type Question } from "@/lib/which-member/quiz";

/** "Which member are you?": start, questions and result. Each game draws new questions; the answers stay in the browser, and only the member of the result is counted. */
export default function MemberQuiz({ members: list }: { members: RankingItem[] }) {
  const { t } = useLanguage();
  const [members] = useState(() => list.map(withQuizPhoto));
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answer[] | null>(null);
  const done = answers?.length ?? 0;
  const result = answers && done === QUIZ_LENGTH ? quizResult(answers, questions) : null;
  const asking = answers && !result;
  const member = (slug: string) => members.find((item) => item.slug === slug)!;
  // While asking, the stage changes with the question and says nothing about the answers.
  const [left, right] = result ? [member(result.order[0].member), member(result.order[0].member)] : [members[done % members.length], members[(done + 3) % members.length]];

  function go(next: Answer[] | null) {
    setAnswers(next);
    window.scrollTo({ top: 0 });
  }

  function start() {
    haptic();
    setQuestions(drawQuestions(questions));
    go([]);
  }

  function answer(value: Answer) {
    const next = [...answers!, value];
    if (next.length === QUIZ_LENGTH) countResult(quizResult(next, questions).order[0].member);
    go(next);
  }

  const back = <Link href="/games" prefetch={false} className="hover:text-white">← {t("Jogos", "Games")}</Link>;
  const title = t("Quem você seria no BABYMONSTER?", "Which BABYMONSTER member are you?");

  return (
    <main className="min-h-screen bg-transparent text-white">
      <QuizBackdrop left={left} right={right} quiet={!asking} />
      <div className={`mx-auto px-4 pb-16 sm:px-6 ${asking ? "max-w-3xl" : "max-w-5xl"} ${PAGE_TOP}`}>
        {asking ? (
          <header className="lg:text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-purple-300">{back}</p>
            <h1 className="mt-1.5 text-xl leading-tight text-zinc-200 md:text-3xl">{title}</h1>
          </header>
        ) : <PageHeader eyebrow={back} title={title} />}
        {result ? (
          <QuizResult result={result} members={members} photos={QUIZ_PHOTOS} onRestart={() => { haptic(); go(null); }} />
        ) : asking ? (
          <QuizQuestion key={done} question={questions[done]} number={done + 1} count={QUIZ_LENGTH}
            onAnswer={answer} onBack={() => go(done ? answers.slice(0, -1) : null)} />
        ) : (
          <section className="mt-6">
            <div className="grid h-80 grid-cols-12 grid-rows-2 overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/50 sm:flex sm:h-96">
              {members.map((item, index) => <span key={item.slug} className={`relative overflow-hidden sm:flex-1 ${index < 4 ? "col-span-3" : "col-span-4"}`}><ItemPicture item={item} photos={QUIZ_PHOTOS} width={384} lettering={false} /></span>)}
            </div>
            <p className="mt-5 max-w-xl text-[15px] leading-6 text-zinc-200">{t("São {count} perguntas no estilo do MBTI e sobre hábitos que as próprias integrantes já contaram. Elas mudam a cada partida. No final, veja com quem você mais se parece, quem chega perto e quem é o seu oposto.", "There are {count} questions, in the style of the MBTI and about habits the members themselves have shared. They change every time you play. At the end, see who you are most like, who comes close and who is your opposite.", { count: QUIZ_LENGTH })}</p>
            <button type="button" onClick={start} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 text-[15px] font-bold text-white shadow-lg shadow-violet-900/40 transition hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400 sm:w-auto">{t("Começar", "Start")}</button>
          </section>
        )}
      </div>
    </main>
  );
}
