"use client";

import Link from "next/link";

import { useLanguage } from "@/components/LanguageProvider";
import type { VoteCampaign } from "@/lib/votes/data";
import { kstDay, timeLeft, voteState } from "@/lib/votes/time";
import { useVoteMarks } from "./useVoteMarks";

/** Home card while at least one award vote is open: the closest deadline first, and today's progress. */
export default function HomeVotes({ votes, now }: { votes: VoteCampaign[]; now: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [marks] = useVoteMarks();
  const at = new Date(now);
  const open = votes.filter((vote) => voteState(vote.opensAt, vote.closesAt, at) === "open");
  if (!open.length) return null;
  const today = kstDay(at);
  const daily = open.filter((vote) => vote.dailyReset);
  const done = daily.filter((vote) => marks[vote.id]?.day === today).length;
  const next = open[0];
  const stage = (pt ? next.stagePt : next.stage) ?? next.stage ?? next.stagePt;

  return (
    <section aria-labelledby="home-votes-title" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <Link
        href="/votes"
        className="group flex flex-col gap-4 rounded-3xl border border-violet-300/25 bg-gradient-to-r from-violet-950/70 via-[#140d22] to-[#0a0810] p-5 transition hover:border-violet-300/50 sm:flex-row sm:items-center sm:p-6"
      >
        <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-500/20 text-3xl">🗳️</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
            {pt ? (open.length === 1 ? "Votação aberta" : `${open.length} votações abertas`) : (open.length === 1 ? "Vote open" : `${open.length} votes open`)}
          </span>
          <span id="home-votes-title" className="mt-1 block font-display text-2xl uppercase leading-none tracking-wide text-white sm:text-3xl">
            {next.award}
          </span>
          <span className="mt-2 block text-sm text-zinc-300">
            {stage ? `${stage} · ` : ""}{pt ? `fecha em ${timeLeft(next.closesAt, at, pt)}` : `closes in ${timeLeft(next.closesAt, at, pt)}`}
            {daily.length ? (pt ? ` · hoje você votou em ${done} de ${daily.length}` : ` · today you voted in ${done} of ${daily.length}`) : ""}
          </span>
        </span>
        <span className="inline-flex min-h-10 shrink-0 items-center self-start rounded-full bg-white px-4 text-sm font-black text-black transition group-hover:bg-violet-100 sm:self-auto">
          {pt ? "Ver onde votar" : "See where to vote"} →
        </span>
      </Link>
    </section>
  );
}
