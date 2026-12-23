import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

import "./game.css";
import MonsterStageGame from "./game";

/** Monster Stage, in open beta since 2026-12-23: listed on /games and in the menu. Search engines index only the official site. */
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const t = await getTranslate();
  return pageMetadata({
    title: "Monster Stage (beta)",
    description: t("Abra uma agência de K-pop em Seul, descubra trainees e forme um grupo de sete. Jogo grátis feito por fãs, no computador ou no celular.", "Open a K-pop agency in Seoul, discover trainees and put together a group of seven. A free fan-made game for computers and phones."),
    path: "/games/monster-stage",
    image: t.locale === "pt-BR" ? "/games/monster-stage/share/pt.jpg" : "/games/monster-stage/share/en.jpg",
    robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
  });
}

export default function MonsterStagePage() {
  return <Suspense fallback={<div className="fixed inset-0 z-[100] bg-[#12081f]" />}><Game /></Suspense>;
}

async function Game() {
  await connection();
  return <MonsterStageGame />;
}
