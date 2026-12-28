import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import RankingGame from "@/components/ranking/RankingGame";
import { PageSkeleton } from "@/components/Skeletons";
import { getTranslate } from "@/lib/i18n/server";
import { isRankingKind, rankingItems } from "@/lib/ranking/items";
import { localizedImage, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ kind: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { kind } = await params;
  const t = await getTranslate();
  const songs = kind === "songs";
  return pageMetadata({
    title: songs
      ? t("Qual é o seu top 5 de músicas do BABYMONSTER?", "What are your top 5 BABYMONSTER songs?")
      : t("Quem é a sua favorita do BABYMONSTER?", "Who is your BABYMONSTER bias?"),
    description: songs
      ? t("Escolha as músicas de que você mais gosta, decida os duelos e poste o seu top 5 do BABYMONSTER.", "Pick the songs you like most, decide the duels and post your BABYMONSTER top 5.")
      : t("Escolha entre duas integrantes de cada vez e receba o seu ranking do BABYMONSTER, com imagem para postar.", "Choose between two members at a time and get your BABYMONSTER ranking, with an image to post."),
    path: `/ranking/${songs ? "songs" : "members"}`,
    image: localizedImage("/ranking/og", t.locale),
  });
}

export default function RankingKindPage(props: Props) {
  return <Suspense fallback={<PageSkeleton />}><Content {...props} /></Suspense>;
}

async function Content({ params }: Props) {
  await connection();
  const { kind } = await params;
  if (!isRankingKind(kind)) notFound();
  return <RankingGame key={kind} kind={kind} items={rankingItems(kind)} />;
}
