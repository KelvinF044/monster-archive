import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import OnThisDayView from "@/components/on-this-day/OnThisDayView";
import { PageSkeleton } from "@/components/Skeletons";
import { getLocale } from "@/lib/i18n/server";
import { loadMoments } from "@/lib/on-this-day/data";
import { archiveToday, comingDays, momentsOn, parseMonthDay } from "@/lib/on-this-day/model";
import { pageMetadata } from "@/lib/seo";
import { createStatelessAuthClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ dia?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const pt = locale === "pt-BR";
  return pageMetadata({
    title: pt ? "Neste dia na história do BABYMONSTER" : "On this day in BABYMONSTER history",
    description: pt
      ? "O que aconteceu com o BABYMONSTER em cada dia do ano: lançamentos, MVs, vitórias, prêmios, eventos e aniversários."
      : "What happened to BABYMONSTER on each day of the year: releases, M/Vs, wins, awards, events and birthdays.",
    path: "/on-this-day",
    locale,
  });
}

export default function OnThisDayPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OnThisDayContent {...props} />
    </Suspense>
  );
}

async function OnThisDayContent({ searchParams }: Props) {
  await connection();
  const now = new Date();
  const today = archiveToday(now);
  const monthDay = parseMonthDay((await searchParams).dia) ?? today.slice(5);
  const moments = await loadMoments(createStatelessAuthClient(), now);
  return <OnThisDayView monthDay={monthDay} moments={momentsOn(moments, monthDay, today)} coming={comingDays(moments, monthDay, today)} today={today} />;
}
