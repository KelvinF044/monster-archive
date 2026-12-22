"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { useLanguage } from "@/components/LanguageProvider";
import { eraAccent } from "@/lib/design/colors";
import type { TimelineEra } from "@/lib/watch/era-timeline";

/** Swipeable timeline of every era, in order and in its own color. Tapping one opens its videos. */
export default function EraTimeline({ eras }: { eras: TimelineEra[] }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  if (eras.length < 2) return null;
  return (
    <section className="mx-auto max-w-7xl px-6 pt-4 pb-10" aria-labelledby="era-timeline">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.3em] text-purple-400">{pt ? "LINHA DO TEMPO" : "TIMELINE"}</p>
          <h2 id="era-timeline" className="mt-1 text-3xl md:text-4xl">{pt ? "Todas as eras" : "Every era"}</h2>
        </div>
        <p className="hidden text-xs text-zinc-400 sm:block">{pt ? "Deslize e toque em uma era" : "Swipe and tap an era"}</p>
      </div>
      <ol className="relative -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-6 px-6 pb-3 [scrollbar-width:thin]">
        {eras.map((era, index) => (
          <li key={era.slug} className="relative w-40 shrink-0 snap-start sm:w-48" style={{ "--accent": eraAccent(era.slug) } as CSSProperties}>
            {/* the line that links the eras */}
            <span aria-hidden="true" className="absolute left-0 right-[-0.75rem] top-[7px] h-0.5 bg-gradient-to-r from-(--accent) to-white/10" />
            <span aria-hidden="true" className="relative z-10 block h-4 w-4 rounded-full border-2 border-night bg-(--accent) shadow-[0_0_12px_var(--accent)]" />
            <Link href={era.href} className="group mt-3 block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-1 hover:border-(--accent)/70 focus-visible:outline-2 focus-visible:outline-(--accent)">
              <div className="relative">
                {era.cover && <YouTubeThumbnail videoId={era.cover.youtube_video_id} thumbnailUrl={era.cover.thumbnail_url} alt="" sizes="(max-width: 639px) 160px, 192px" fallbackGradient="from-purple-950 to-black" />}
                <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="border-t-2 border-(--accent) p-3">
                <p className="truncate font-display text-lg uppercase leading-tight text-white">{era.name}</p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {era.year ?? "—"} · {era.count} {pt ? (era.count === 1 ? "vídeo" : "vídeos") : (era.count === 1 ? "video" : "videos")}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
