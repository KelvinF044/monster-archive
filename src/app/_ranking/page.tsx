import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import RankingHome from "@/components/ranking/RankingHome";
import { PageSkeleton } from "@/components/Skeletons";
import { getTranslate } from "@/lib/i18n/server";
import { rankingItems } from "@/lib/ranking/items";
import { localizedImage, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const t = await getTranslate();
  return pageMetadata({
    title: t("Monte o seu ranking do BABYMONSTER", "Make your BABYMONSTER ranking"),
    description: t("Escolha entre duas de cada vez e descubra o seu ranking de integrantes e o seu top 5 de músicas do BABYMONSTER, com imagem para postar.", "Choose between two at a time and find out your BABYMONSTER member ranking and your top 5 songs, with an image to post."),
    path: "/ranking",
    image: localizedImage("/ranking/og", t.locale),
  });
}

export default function RankingPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await connection();
  return <RankingHome members={rankingItems("members")} songs={rankingItems("songs")} />;
}
