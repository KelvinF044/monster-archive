"use client";

import { haptic } from "@/lib/app/native";
import { useLanguage } from "@/components/LanguageProvider";
import type { VoteCampaign } from "@/lib/votes/data";
import { PLATFORM_NAMES, platformGuide } from "@/lib/votes/platforms";
import { kstDay, liveStreak, timeLeft, voteState } from "@/lib/votes/time";
import { useVoteMarks } from "./useVoteMarks";

const brt = (pt: boolean) => new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const kst = (pt: boolean) => new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { timeZone: "Asia/Seoul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** One vote: where, until when (Brasília and Korea time), how, and the fan's own "I voted today". */
export default function VoteCampaignCard({ vote, now }: { vote: VoteCampaign; now: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [marks, toggle] = useVoteMarks();
  const at = new Date(now);
  const state = voteState(vote.opensAt, vote.closesAt, at);
  const today = kstDay(at);
  const votedToday = marks[vote.id]?.day === today;
  const streak = liveStreak(marks, vote.id, today);
  const category = (pt ? vote.categoryPt : vote.category) ?? vote.category ?? vote.categoryPt;
  const stage = (pt ? vote.stagePt : vote.stage) ?? vote.stage ?? vote.stagePt;
  const notes = (pt ? vote.notesPt : vote.notesEn) ?? vote.notesPt ?? vote.notesEn;
  const lastDay = state === "open" && new Date(vote.closesAt).getTime() - at.getTime() < 86_400_000;
  const host = (() => { try { return new URL(vote.sourceUrl).hostname.replace(/^www\./, ""); } catch { return vote.sourceUrl; } })();

  return (
    <article className={`rounded-3xl border p-5 sm:p-6 ${state === "open" ? "border-violet-300/30 bg-gradient-to-br from-violet-950/60 via-[#110c1c] to-[#08070d]" : "border-white/10 bg-white/[0.03]"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">{vote.award}</p>
          <h3 className="mt-1 text-2xl leading-tight text-white sm:text-3xl">{category ?? vote.award}</h3>
          {stage ? <p className="mt-1 text-sm text-zinc-400">{stage}</p> : null}
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${
          lastDay ? "bg-rose-500/20 text-rose-200" : state === "open" ? "bg-emerald-500/15 text-emerald-200" : state === "upcoming" ? "bg-sky-500/15 text-sky-200" : "bg-zinc-500/20 text-zinc-300"
        }`}>
          {state === "open"
            ? lastDay ? (pt ? `Último dia · fecha em ${timeLeft(vote.closesAt, at, pt)}` : `Last day · closes in ${timeLeft(vote.closesAt, at, pt)}`)
              : (pt ? `Aberta · fecha em ${timeLeft(vote.closesAt, at, pt)}` : `Open · closes in ${timeLeft(vote.closesAt, at, pt)}`)
            : state === "upcoming" ? (pt ? `Abre em ${timeLeft(vote.opensAt, at, pt)}` : `Opens in ${timeLeft(vote.opensAt, at, pt)}`)
              : (pt ? "Encerrada" : "Closed")}
        </span>
      </div>

      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-2xl bg-black/30 px-4 py-3">
          <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">{pt ? "Horário de Brasília" : "Brasília time"}</dt>
          <dd className="mt-1 text-zinc-200">{brt(pt).format(new Date(vote.opensAt))} → {brt(pt).format(new Date(vote.closesAt))}</dd>
        </div>
        <div className="rounded-2xl bg-black/30 px-4 py-3">
          <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">{pt ? "Horário da Coreia" : "Korea time (KST)"}</dt>
          <dd className="mt-1 text-zinc-200">{kst(pt).format(new Date(vote.opensAt))} → {kst(pt).format(new Date(vote.closesAt))}</dd>
        </div>
      </dl>

      {notes ? <p className="mt-4 text-sm leading-6 text-zinc-300">{notes}</p> : null}

      {vote.platforms.length ? (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">{pt ? "Onde votar" : "Where to vote"}</p>
          {vote.platforms.map((platform) => {
            const name = platform === "other" ? (pt ? "O app da premiação" : "The award's app") : PLATFORM_NAMES[platform];
            return (
              <details key={platform} className="group rounded-2xl border border-white/10 bg-white/[0.03]">
                <summary className="tap-target flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-white">
                  <span>📱 {name}</span>
                  <span className="text-xs font-semibold text-zinc-400 group-open:hidden">{pt ? "Como votar" : "How to vote"}</span>
                </summary>
                <ol className="list-decimal space-y-1.5 px-9 pb-4 text-sm leading-6 text-zinc-300">
                  {platformGuide(name, pt).map((step) => <li key={step}>{step}</li>)}
                </ol>
              </details>
            );
          })}
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {state === "open" && vote.dailyReset ? (
          <button
            type="button"
            aria-pressed={votedToday}
            onClick={() => { haptic(); toggle(vote.id, today); }}
            className={`tap-target inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-black transition ${
              votedToday ? "bg-emerald-400 text-black" : "bg-white text-black hover:bg-violet-100"
            }`}
          >
            {votedToday ? "✓" : "🗳️"} {votedToday ? (pt ? "Votei hoje!" : "Voted today!") : (pt ? "Marcar: votei hoje" : "Mark: I voted today")}
          </button>
        ) : null}
        {vote.voteUrl && state !== "closed" ? (
          <a href={vote.voteUrl} target="_blank" rel="noopener noreferrer" className="tap-target inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-bold text-white hover:bg-white/10">
            {pt ? "Página oficial da votação" : "Official voting page"} ↗
          </a>
        ) : null}
        {streak > 0 && state === "open" ? (
          <span className="text-sm font-bold text-amber-200">🔥 {pt ? (streak === 1 ? "1 dia seguido" : `${streak} dias seguidos`) : (streak === 1 ? "1 day in a row" : `${streak} days in a row`)}</span>
        ) : null}
      </div>
      {state === "open" && vote.dailyReset ? (
        <p className="mt-2 text-xs text-zinc-500">
          {pt ? "Fica salvo só neste aparelho e zera ao meio-dia de Brasília, quando o dia vira na Coreia." : "Saved on this device only; it resets when the day starts in Korea."}
        </p>
      ) : null}

      <p className="mt-4 text-xs text-zinc-500">
        {pt ? "Fonte" : "Source"}:{" "}
        <a href={vote.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{host} ↗</a>
      </p>
    </article>
  );
}
