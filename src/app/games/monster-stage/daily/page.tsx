import type { Metadata } from "next";
import { Suspense } from "react";

import "../game.css";
import DailyPage from "./daily-page";

/**
 * "Audição do dia" on its own address, to be opened from a shared link without a game in progress.
 * Hidden like the rest of the test version: no menu, no sitemap, not indexed.
 */
export const metadata: Metadata = {
  title: "Audição do dia · Monster Stage (beta)",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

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
