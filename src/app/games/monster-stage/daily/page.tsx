import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

import "../game.css";
import DailyPage from "./daily-page";

/** "Audição do dia" on its own address, to be opened from a shared link without a game in progress. */
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const t = await getTranslate();
  return pageMetadata({
    title: `${t("Audição do dia", "Daily audition")} · Monster Stage (beta)`,
    description: t("Seis candidatas, três vagas e cinco tentativas. Siga as pistas e monte o trio de hoje, igual para todo mundo.", "Six candidates, three spots and five tries. Follow the clues and find today's trio, the same for everyone."),
    path: "/games/monster-stage/daily",
    image: t.locale === "pt-BR" ? "/games/monster-stage/share/pt.jpg" : "/games/monster-stage/share/en.jpg",
    robots: process.env.VERCEL_ENV === "production" ? undefined : { index: false, follow: false },
  });
}

type Search = Promise<{ day?: string | string[] }>;

export default function MonsterStageDailyPage({ searchParams }: { searchParams: Search }) {
  return <Suspense fallback={<div className="fixed inset-0 z-[100] bg-[#12081f]" />}><Today searchParams={searchParams} /></Suspense>;
}

async function Today({ searchParams }: { searchParams: Search }) {
  const { day } = await searchParams;
  // Another day can be opened only outside the official site, to test it.
  const other = process.env.VERCEL_ENV !== "production" && typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined;
  return <DailyPage day={other} />;
}
