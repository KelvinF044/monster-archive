"use client";

import Link from "next/link";

import { useLanguage } from "@/components/LanguageProvider";
import type { VoteCampaign } from "@/lib/votes/data";
import { voteState } from "@/lib/votes/time";
import VoteCampaignCard from "./VoteCampaignCard";

const TEXT = {
  pt: {
    title: "Votações",
    intro: "Onde votar no BABYMONSTER agora, até quando (no horário de Brasília e da Coreia) e como votar em cada app. Marque \"Votei hoje\" para não perder nenhum dia.",
    open: "Abertas agora",
    upcoming: "Abrem em breve",
    none: "Nenhuma votação aberta agora. Quando abrir uma nova, ela aparece aqui e na Home.",
    reminder: "Quer um lembrete diário? Ative \"Votações\" nas notificações do app.",
    reminderLink: "Configurar notificações",
    past: "Já encerradas",
    trophies: "Ver a Sala de Troféus",
    disclaimer: "O Monster Archive é um site de fãs, sem ligação com as premiações ou com a YG. Sempre confira as regras oficiais de cada votação.",
  },
  en: {
    title: "Votes",
    intro: "Where to vote for BABYMONSTER right now, until when (Brasília and Korea time) and how to vote in each app. Mark \"I voted today\" so you never miss a day.",
    open: "Open now",
    upcoming: "Opening soon",
    none: "No vote is open right now. When a new one opens, it shows here and on the Home.",
    reminder: "Want a daily reminder? Turn on \"Votes\" in the app's notifications.",
    reminderLink: "Notification settings",
    past: "Already closed",
    trophies: "See the Trophy Room",
    disclaimer: "Monster Archive is a fan site, not related to the awards or to YG. Always check each vote's official rules.",
  },
};

export default function VotesView({ current, past, now }: { current: VoteCampaign[]; past: VoteCampaign[]; now: string }) {
  const { locale } = useLanguage();
  const text = TEXT[locale === "pt-BR" ? "pt" : "en"];
  const at = new Date(now);
  const open = current.filter((vote) => voteState(vote.opensAt, vote.closesAt, at) === "open");
  const upcoming = current.filter((vote) => voteState(vote.opensAt, vote.closesAt, at) === "upcoming");

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
        <p className="mb-3 text-xs font-bold tracking-[0.3em] text-purple-400">MONSTER ARCHIVE / {text.title.toUpperCase()}</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-5xl md:text-7xl">🗳️ {text.title}</h1>
          <Link href="/status/trophies" className="chip text-zinc-300 hover:bg-white/10">🏆 {text.trophies}</Link>
        </div>
        <p className="mt-3 max-w-2xl text-zinc-400">{text.intro}</p>

        <section aria-labelledby="votes-open" className="mt-10">
          <h2 id="votes-open" className="text-2xl text-white">{text.open}</h2>
          {open.length ? (
            <div className="mt-4 space-y-4">{open.map((vote) => <VoteCampaignCard key={vote.id} vote={vote} now={now} />)}</div>
          ) : (
            <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-zinc-400">{text.none}</p>
          )}
        </section>

        <p className="mt-6 rounded-2xl border border-violet-300/20 bg-violet-500/10 px-4 py-3 text-sm text-violet-100">
          🔔 {text.reminder}{" "}
          <Link href="/app#notifications" className="font-bold underline underline-offset-2">{text.reminderLink}</Link>
        </p>

        {upcoming.length ? (
          <section aria-labelledby="votes-upcoming" className="mt-10">
            <h2 id="votes-upcoming" className="text-2xl text-white">{text.upcoming}</h2>
            <div className="mt-4 space-y-4">{upcoming.map((vote) => <VoteCampaignCard key={vote.id} vote={vote} now={now} />)}</div>
          </section>
        ) : null}

        {past.length ? (
          <section aria-labelledby="votes-past" className="mt-10">
            <h2 id="votes-past" className="text-2xl text-white">{text.past}</h2>
            <div className="mt-4 space-y-4">{past.map((vote) => <VoteCampaignCard key={vote.id} vote={vote} now={now} />)}</div>
          </section>
        ) : null}

        <p className="mt-10 text-xs leading-5 text-zinc-500">{text.disclaimer}</p>
      </div>
    </main>
  );
}
