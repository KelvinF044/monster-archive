"use client";

import Link from "next/link";

import { formatMilestone } from "@/lib/admin/milestones/format";
import { byProximity, formatForecast, formatLeft, type Milestone } from "@/lib/milestones/model";

export type MilestoneItem = { id: string; title: string; color: string; href?: string; milestone: Milestone; passed: number | null };

const SHOWN = 6;

export function MilestoneBar({ percent, color }: { percent: number; color: string }) {
  return (
    <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-white/10">
      <span className="block h-full rounded-full" style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${color}, #ff2e88)` }} />
    </span>
  );
}

/** Songs or M/Vs closest to their next round number. On phones the cards slide sideways. */
export default function NextMilestones({ items, unit, forecast, pt }: { items: MilestoneItem[]; unit: "streams" | "views"; forecast: boolean; pt: boolean }) {
  const shown = [...items].sort((a, b) => byProximity(a.milestone, b.milestone)).slice(0, SHOWN);
  if (!shown.length) return null;
  const number = new Intl.NumberFormat(pt ? "pt-BR" : "en-US");
  const locale = pt ? "pt-BR" : "en";
  return (
    <section aria-labelledby="next-milestones" className="mt-6">
      <h2 id="next-milestones" className="text-2xl text-white">{pt ? "Próximos marcos" : "Next milestones"}</h2>
      <p className="mt-1 text-sm text-zinc-400">
        {unit === "streams"
          ? pt ? "As músicas mais perto do próximo número redondo no Spotify." : "The songs closest to their next round number on Spotify."
          : pt ? "Os MVs mais perto do próximo número redondo no YouTube." : "The M/Vs closest to their next round number on YouTube."}
        {forecast ? (pt ? " A previsão é nossa, pela média da última semana." : " The forecast is ours, from last week's average.") : ""}
      </p>
      <ul className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {shown.map((item) => {
          const when = forecast ? formatForecast(item.milestone, pt) : null;
          const content = (
            <>
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-sm font-bold text-white">{item.title}</span>
                <span className="shrink-0 font-display text-xl leading-none text-white">{formatMilestone(item.milestone.goal, locale)}</span>
              </span>
              <span className="mt-3 block"><MilestoneBar percent={item.milestone.percent} color={item.color} /></span>
              {forecast ? (
                <>
                  <span className="mt-3 block text-sm text-zinc-200">{formatLeft(item.milestone.missing, pt)}</span>
                  {when ? <span className="mt-0.5 block text-xs text-zinc-400 first-letter:uppercase">{when}</span> : null}
                </>
              ) : <span className="mt-3 block text-sm tabular-nums text-zinc-200">{number.format(item.milestone.total)}</span>}
              {item.passed ? <span className="mt-2 inline-block rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200">🎉 {pt ? `Passou de ${formatMilestone(item.passed, locale)} esta semana` : `Passed ${formatMilestone(item.passed, locale)} this week`}</span> : null}
            </>
          );
          const card = "block h-full rounded-2xl border border-white/10 bg-white/[0.03] p-4";
          return (
            <li key={item.id} className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-auto">
              {item.href
                ? <Link href={item.href} className={`${card} transition hover:border-violet-300/50 focus-visible:outline-2 focus-visible:outline-purple-400`}>{content}</Link>
                : <div className={card}>{content}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
