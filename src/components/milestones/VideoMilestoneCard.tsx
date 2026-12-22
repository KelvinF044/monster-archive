"use client";

import { MilestoneBar } from "@/components/milestones/NextMilestones";
import { formatMilestone } from "@/lib/admin/milestones/format";
import { formatForecast, formatLeft } from "@/lib/milestones/model";
import type { VideoMilestone } from "@/lib/milestones/youtube";

/** View count of the video on YouTube and, once it is on the way, the next round number. */
export default function VideoMilestoneCard({ data, color, pt }: { data: VideoMilestone; color: string; pt: boolean }) {
  const tag = pt ? "pt-BR" : "en-US";
  const day = new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${data.readOn}T00:00:00Z`));
  // A goal far away says little: a 200 thousand view video does not need "next: 10 million".
  const next = data.milestone && data.milestone.percent >= 40 ? data.milestone : null;
  const when = next && data.forecast ? formatForecast(next, pt) : null;
  return (
    <section aria-label={pt ? "Visualizações no YouTube" : "Views on YouTube"} className="mt-6 max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-display text-2xl leading-none tabular-nums text-white sm:text-3xl">{new Intl.NumberFormat(tag).format(data.views)}</span>
        <span className="text-xs text-zinc-400">{pt ? `visualizações no YouTube em ${day}` : `views on YouTube on ${day}`}</span>
      </p>
      {next ? (
        <>
          <div className="mt-3"><MilestoneBar percent={next.percent} color={color} /></div>
          <p className="mt-3 text-sm text-zinc-300">
            {pt ? "Próximo marco: " : "Next milestone: "}<strong className="text-white">{formatMilestone(next.goal, pt ? "pt-BR" : "en")}</strong>
            {data.forecast ? `. ${formatLeft(next.missing, pt)}` : ""}
            {when ? `, ${when}.` : data.forecast ? "." : ""}
          </p>
          {when ? <p className="mt-1 text-xs text-zinc-500">{pt ? "Previsão nossa, pela média da última semana. Não é um dado do YouTube." : "Our own forecast, from last week's average. Not a YouTube number."}</p> : null}
        </>
      ) : null}
    </section>
  );
}
