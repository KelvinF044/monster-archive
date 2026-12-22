"use client";

import Link from "@/components/SiteLink";

import { useChecklist } from "@/components/shows/useChecklist";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { haptic } from "@/lib/app/native";
import type { EssentialVideo } from "@/lib/start/data";
import type { Translate } from "@/lib/i18n/translate";

/** The first videos to watch, in order. Opening one marks it as seen; the marks stay on this device. */
export default function EssentialVideos({ videos, t }: { videos: EssentialVideo[]; t: Translate }) {
  const { marked, toggle } = useChecklist("start-here");
  const seen = videos.filter((video) => marked.includes(video.youtubeId)).length;
  const done = seen === videos.length;
  return (
    <section id="videos" aria-labelledby="start-videos" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="start-videos" className="text-3xl text-white md:text-4xl">{t("{count} vídeos para começar", "{count} videos to start with", { count: videos.length })}</h2>
        <p aria-live="polite" className="text-sm font-bold text-fuchsia-200">
          {done ? t("Você viu todos! 💜", "You watched them all! 💜") : t("{seen} de {count} vistos", "{seen} of {count} watched", { seen, count: videos.length })}
        </p>
      </div>
      <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-[#ff2e88] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(seen / videos.length) * 100}%` }} />
      </div>
      <ol className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {videos.map((video, index) => {
          const on = marked.includes(video.youtubeId);
          return (
            <li key={video.youtubeId} className={`flex flex-col rounded-2xl border transition ${on ? "border-fuchsia-300/35 bg-fuchsia-400/[0.06]" : "border-white/10 bg-white/[0.03]"}`}>
              <Link href={video.href} onClick={() => { if (!on) toggle(video.youtubeId); }} className="group flex flex-1 gap-4 rounded-2xl p-3 focus-visible:outline-2 focus-visible:outline-purple-400">
                <span className="relative w-32 shrink-0 self-start overflow-hidden rounded-xl sm:w-40">
                  <YouTubeThumbnail videoId={video.youtubeId} thumbnailUrl={video.thumbnailUrl} alt="" sizes="(max-width: 639px) 128px, 160px" fallbackGradient="from-purple-950 to-black" />
                  <span aria-hidden="true" className="absolute left-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/75 font-display text-sm text-white">{index + 1}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-violet-300">{t.pick({ pt: video.kindPt, en: video.kindEn })}</span>
                  <span className="mt-0.5 block font-display text-xl leading-tight text-white group-hover:underline">{video.title}</span>
                  <span className="mt-1.5 block text-sm leading-5 text-zinc-300">{t.pick({ pt: video.whyPt, en: video.whyEn })}</span>
                </span>
              </Link>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 border-t border-white/[0.07] px-4 text-sm font-bold text-zinc-300 has-focus-visible:outline-2 has-focus-visible:outline-purple-400">
                <input type="checkbox" checked={on} onChange={() => { haptic(); toggle(video.youtubeId); }} className="size-4 shrink-0 accent-fuchsia-500" />
                {t("Já vi", "Watched")}<span className="sr-only">: {video.title}</span>
              </label>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
