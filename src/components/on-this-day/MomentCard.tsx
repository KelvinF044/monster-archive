"use client";

import Link from "@/components/SiteLink";

import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { momentTitle, yearsLabel, type Moment, type MomentKind } from "@/lib/on-this-day/model";
import type { Translate } from "@/lib/i18n/translate";
import Icon, { type IconName } from "@/components/Icon";

export const MOMENT_KINDS: Record<MomentKind, { icon: IconName; pt: string; en: string }> = {
  birthday: { icon: "cake", pt: "Aniversário", en: "Birthday" },
  release: { icon: "disc", pt: "Lançamento", en: "Release" },
  mv: { icon: "clapper", pt: "MV", en: "M/V" },
  win: { icon: "trophy", pt: "Vitória em music show", en: "Music show win" },
  award: { icon: "award", pt: "Prêmio ou marco", en: "Award or milestone" },
  event: { icon: "calendar", pt: "Evento", en: "Event" },
  news: { icon: "news", pt: "Notícia", en: "News" },
  stage: { icon: "mic", pt: "Apresentação", en: "Performance" },
  video: { icon: "reel", pt: "Vídeo", en: "Video" },
};

export default function MomentCard({ moment, today, t }: { moment: Moment; today: string; t: Translate }) {
  const kind = MOMENT_KINDS[moment.kind];
  const detail = t.pick({ pt: moment.detailPt, en: moment.detailEn });
  return (
    <Link href={moment.href} className="group flex h-full gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-purple-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300">
      {moment.youtubeId ? (
        <span className="w-28 shrink-0 self-start overflow-hidden rounded-xl sm:w-32">
          <YouTubeThumbnail videoId={moment.youtubeId} thumbnailUrl={moment.thumbnail} alt="" showLabels={false} sizes="128px" fallbackGradient="from-purple-950 to-black" />
        </span>
      ) : <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center self-start rounded-xl bg-white/[0.06] text-violet-200"><Icon name={kind.icon} className="size-7" /></span>}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2 text-xs">
          <span className="font-display text-base text-fuchsia-300">{moment.date.slice(0, 4)}</span>
          <span className="text-zinc-400">{yearsLabel(moment.date, today, t)}</span>
        </span>
        <span className="mt-0.5 line-clamp-3 break-words text-sm font-bold leading-5 text-white group-hover:underline">{momentTitle(moment, t)}</span>
        <span className="mt-1 block text-xs text-zinc-400">{t.pick(kind)}{detail ? ` · ${detail}` : ""}</span>
      </span>
    </Link>
  );
}
