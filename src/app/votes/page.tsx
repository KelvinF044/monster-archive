import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import { PageSkeleton } from "@/components/Skeletons";
import VotesView from "@/components/votes/VotesView";
import { getLocale } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { loadCurrentVotes, loadPastVotes } from "@/lib/votes/data";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const pt = (await getLocale()) === "pt-BR";
  return pageMetadata({
    title: pt ? "Votações" : "Votes",
    description: pt
      ? "Onde votar no BABYMONSTER agora: prazos no horário de Brasília e da Coreia, apps e passo a passo."
      : "Where to vote for BABYMONSTER right now: deadlines in Brasília and Korea time, apps and step-by-step guides.",
    path: "/votes",
    locale: pt ? "pt-BR" : "en",
  });
}

export default function VotesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <VotesContent />
    </Suspense>
  );
}

async function VotesContent() {
  await connection();
  const db = await createClient();
  const now = new Date();
  const [current, past] = await Promise.all([
    loadCurrentVotes(db, now).catch((error) => { console.error("Could not load votes:", error); return []; }),
    loadPastVotes(db, now).catch(() => []),
  ]);
  return <VotesView current={current} past={past} now={now.toISOString()} />;
}
