"use client";

import Link from "next/link";

import { useLanguage } from "@/components/LanguageProvider";

export default function TrophiesComingSoon() {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="mb-4 text-xs font-bold tracking-[0.3em] text-purple-400">MONSTER ARCHIVE / STATUS</p>
        <h1 className="text-5xl font-black md:text-7xl">{pt ? "Sala de Troféus" : "Trophy Room"}</h1>
        <p className="mx-auto mt-4 max-w-xl text-zinc-400">
          {pt
            ? "Em breve: uma sala com prateleiras para as vitórias em music shows, prêmios e certificações do BABYMONSTER, cada um com a sua fonte."
            : "Coming soon: a room with shelves for BABYMONSTER's music show wins, awards and certifications, each one with its source."}
        </p>
        <span aria-hidden="true" className="mt-10 block text-7xl">🏆</span>
        <Link href="/status/charts" className="mt-10 inline-block rounded-full bg-purple-500/20 px-5 py-2 text-sm font-bold text-purple-200 hover:bg-purple-500/30">
          {pt ? "Ver os Charts" : "See the Charts"} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
