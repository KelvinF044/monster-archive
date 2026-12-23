import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/Skeletons";
import { getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

import "./games.css";
import GamesView from "./games-view";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const t = await getTranslate();
  return pageMetadata({
    title: t("Jogos", "Games"),
    description: t("Jogos grátis feitos por fãs: monte a sua agência em Monster Stage, descubra o vídeo do Arquivo Diário e acerte o trio da Audição do dia.", "Free fan-made games: run your own agency in Monster Stage, guess the Daily Archive video and find the Daily audition trio."),
    path: "/games",
    image: t.locale === "pt-BR" ? "/games/monster-stage/share/pt.jpg" : "/games/monster-stage/share/en.jpg",
    robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
  });
}

export default function GamesPage() {
  return <Suspense fallback={<PageSkeleton />}><Games /></Suspense>;
}

async function Games() {
  await connection();
  return <GamesView />;
}
