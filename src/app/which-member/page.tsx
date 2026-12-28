import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/Skeletons";
import MemberQuiz from "@/components/which-member/MemberQuiz";
import { getTranslate } from "@/lib/i18n/server";
import { rankingItems } from "@/lib/ranking/items";
import { localizedImage, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const t = await getTranslate();
  return pageMetadata({
    title: t("Quem você seria no BABYMONSTER?", "Which BABYMONSTER member are you?"),
    description: t("Responda perguntas no estilo do MBTI e descubra com qual integrante do BABYMONSTER você mais se parece, quem chega perto e quem é o seu oposto.", "Answer questions in the style of the MBTI and find out which BABYMONSTER member you are most like, who comes close and who is your opposite."),
    path: "/which-member",
    image: localizedImage("/which-member/og", t.locale),
  });
}

export default function WhichMemberPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await connection();
  return <MemberQuiz members={rankingItems("members")} />;
}
