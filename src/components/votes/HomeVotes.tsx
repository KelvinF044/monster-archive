"use client";

import Link from "@/components/SiteLink";

import { useLanguage } from "@/components/LanguageProvider";
import type { VoteCampaign } from "@/lib/votes/data";
import { kstDay, timeLeft, voteState } from "@/lib/votes/time";
import { useVoteMarks } from "./useVoteMarks";
import Icon from "@/components/Icon";

/** Home card while at least one award vote is open: the closest deadline first, and today's progress. */
export default function HomeVotes({ votes, now }: { votes: VoteCampaign[]; now: string }) {
  const { t } = useLanguage();
  const [marks] = useVoteMarks();
  const at = new Date(now);
  const open = votes.filter((vote) => voteState(vote.opensAt, vote.closesAt, at) === "open");
  if (!open.length) return null;
  const today = kstDay(at);
  const daily = open.filter((vote) => vote.dailyReset);
  const done = daily.filter((vote) => marks[vote.id]?.day === today).length;
  const next = open[0];
  const stage = t.pick({ pt: next.stagePt, en: next.stage });

  return (
    <section aria-labelledby="home-votes-title" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <Link
        href="/votes"
        className="group flex flex-col gap-4 rounded-3xl border border-violet-300/25 bg-gradient-to-r from-violet-950/70 via-[#140d22] to-[#0a0810] p-5 transition hover:border-violet-300/50 sm:flex-row sm:items-center sm:p-6"
      >
        <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-200"><Icon name="vote" className="size-8" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
            {(open.length === 1 ? t("Votação aberta", "Vote open") : t("{count} votações abertas", "{count} votes open", { count: open.length }))}
          </span>
          <span id="home-votes-title" className="mt-1 block font-display text-2xl uppercase leading-none tracking-wide text-white sm:text-3xl">
            {next.award}
          </span>
          <span className="mt-2 block text-sm text-zinc-300">
            {stage ? `${stage} · ` : ""}{t("fecha em {time}", "closes in {time}", { time: timeLeft(next.closesAt, at, t) })}
            {daily.length ? t(" · hoje você votou em {done} de {count}", " · today you voted in {done} of {count}", { done, count: daily.length }) : ""}
          </span>
        </span>
        <span className="inline-flex min-h-10 shrink-0 items-center self-start rounded-full bg-white px-4 text-sm font-black text-black transition group-hover:bg-violet-100 sm:self-auto">
          {t("Ver onde votar", "See where to vote")} →
        </span>
      </Link>
    </section>
  );
}
