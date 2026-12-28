"use client";

import { useState } from "react";

import ItemPicture from "@/components/fan-image/ItemPicture";
import { useLanguage } from "@/components/LanguageProvider";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import Link from "@/components/SiteLink";
import QuizQuestion from "@/components/which-member/QuizQuestion";
import QuizResult from "@/components/which-member/QuizResult";
import { haptic } from "@/lib/app/native";
import { useMemberImages } from "@/lib/design/useMemberImages";
import type { RankingItem } from "@/lib/ranking/items";
import { QUESTIONS, quizResult, type Answer } from "@/lib/which-member/quiz";

/** "Which member are you?": start, questions and result. The answers stay in the browser. */
export default function MemberQuiz({ members }: { members: RankingItem[] }) {
  const { t } = useLanguage();
  const photos = useMemberImages();
  const [answers, setAnswers] = useState<Answer[] | null>(null);
  const done = answers?.length ?? 0;

  function restart(next: Answer[] | null) {
    haptic();
    setAnswers(next);
    window.scrollTo({ top: 0 });
  }

  function answer(value: Answer) {
    setAnswers((now) => [...(now ?? []), value]);
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-5xl px-4 pb-16 sm:px-6 ${PAGE_TOP}`}>
        <PageHeader eyebrow={<Link href="/games" className="hover:text-white">← {t("Jogos", "Games")}</Link>} title={t("Quem você seria no BABYMONSTER?", "Which BABYMONSTER member are you?")} />
        {!answers ? (
          <section className="mt-6">
            <div className="flex h-64 overflow-hidden rounded-3xl border border-white/10 sm:h-96">
              {members.map((item) => <span key={item.slug} className="relative flex-1 overflow-hidden"><ItemPicture item={item} photos={photos} width={256} lettering={false} /></span>)}
            </div>
            <p className="mt-5 max-w-xl text-[15px] leading-6 text-zinc-300">{t("São {count} perguntas no estilo do MBTI e sobre hábitos que as próprias integrantes já contaram. No final, veja com quem você mais se parece, quem chega perto e quem é o seu oposto.", "There are {count} questions, in the style of the MBTI and about habits the members themselves have shared. At the end, see who you are most like, who comes close and who is your opposite.", { count: QUESTIONS.length })}</p>
            <button type="button" onClick={() => restart([])} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 text-[15px] font-bold text-white shadow-lg shadow-violet-900/40 transition hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400 sm:w-auto">{t("Começar", "Start")}</button>
          </section>
        ) : done < QUESTIONS.length ? (
          <QuizQuestion key={done} question={QUESTIONS[done]} number={done + 1} count={QUESTIONS.length}
            onAnswer={answer} onBack={() => setAnswers(done ? answers.slice(0, -1) : null)} />
        ) : (
          <QuizResult result={quizResult(answers)} members={members} photos={photos} onRestart={() => restart(null)} />
        )}
      </div>
    </main>
  );
}
