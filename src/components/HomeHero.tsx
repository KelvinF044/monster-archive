
"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import type { HomeEventItem } from "@/lib/editorial/data";
import type { RecentVideo } from "@/lib/watch/recent";
import { localText } from "@/lib/editorial/model";
import { daysUntilEvent } from "@/lib/editorial/agenda-presentation";
import LiveCountdown from "@/components/editorial/LiveCountdown";

type HomeHeroProps = {
  heroImage: string | null;
  stats: { videos: number | null; events: number | null };
  nextEvent: HomeEventItem | null;
  latest: RecentVideo | null;
  now: string;
};

const quick = "group flex min-w-0 items-center gap-3 rounded-2xl border border-white/12 bg-black/45 p-2.5 pr-4 backdrop-blur-md transition hover:border-violet-300/60 focus-visible:outline-2 focus-visible:outline-purple-300";

export default function HomeHero({ heroImage, stats, nextEvent, latest, now }: HomeHeroProps) {
  const { dictionary, locale } = useLanguage();
  const home = dictionary.home;
  const pt = locale === "pt-BR";
  const number = new Intl.NumberFormat(pt ? "pt-BR" : "en-US");
  const statItems = [
    { value: "07", label: home.membersStat },
    stats.videos !== null && { value: number.format(stats.videos), label: pt ? "VÍDEOS" : "VIDEOS" },
    stats.events !== null && { value: number.format(stats.events), label: pt ? "EVENTOS" : "EVENTS" },
  ].filter(Boolean) as { value: string; label: string }[];
  const days = nextEvent ? daysUntilEvent(nextEvent, new Date(now)) : null;
  const startDay = nextEvent?.starts_on ? new Date(nextEvent.starts_on.slice(0, 10) + "T00:00:00Z") : null;
  const shortDay = startDay && !Number.isNaN(startDay.getTime())
    ? new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { day: "2-digit", month: "short", timeZone: "UTC" }).format(startDay).replace(".", "").replace(" de ", " ").toUpperCase()
    : "TBA";
  const badge = days === null || days < 0 ? shortDay : days === 0 ? "D-DAY" : `D-${days}`;

  return (
    <section className="relative min-h-[650px] overflow-hidden md:min-h-[clamp(760px,92svh,1000px)]">

      {/* RESPONSIVE BACKGROUND IMAGE */}

      <div className="fade-bottom pointer-events-none absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#151020] via-[#0c0c12] to-[#07060b] md:aspect-auto md:h-[clamp(760px,92svh,1000px)]">

        {heroImage ? (
          <Image
            src={heroImage}
            alt={home.heroImageAlt}
            fill
            sizes="100vw"
            fetchPriority="high"
            className="archive-hero-image object-cover object-center md:object-top"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#151020] via-[#0c0c12] to-[#07060b]" />
        )}

        {/* IMAGE FADE */}

        <div className="absolute inset-0 bg-gradient-to-b from-[#07060b]/10 via-[#07060b]/25 to-[#07060b] md:bg-gradient-to-t md:from-[#07060b]/85 md:via-transparent md:to-[#07060b]/15" />

      </div>

      {/* DARK OVERLAYS */}

      <div className="fade-bottom pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07060b]/65 via-[#07060b]/35 to-[#07060b]/20 md:from-[#07060b]/85 md:via-[#07060b]/55 md:to-[#07060b]/20" />

      <div className="fade-bottom pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07060b]/45 via-transparent to-transparent" />

      {/* PURPLE EFFECTS */}

      <div className="fade-bottom pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_30%,rgba(124,58,237,0.22),transparent_55%)]" />

      <div className="fade-bottom pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_90%,rgba(88,28,135,0.15),transparent_50%)]" />

      {/* HERO CONTENT */}

      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-[52vw] pb-10 sm:pt-[44vw] md:pt-36 md:pb-14">

        <div className="mb-8 flex items-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-violet-400 to-hot" />

          <span className="text-xs font-bold tracking-[0.3em] text-purple-300">
            {home.heroEyebrow}
          </span>
        </div>

        <h1 className="max-w-4xl text-[clamp(2.25rem,11vw,3.5rem)] uppercase leading-[0.95] sm:text-6xl md:text-8xl lg:text-[7.5rem]">
          {home.heroLine1}
          <br />
          {home.heroLine2}
          <br />

          <span className="bg-gradient-to-r from-violet-300 via-fuchsia-400 to-hot bg-clip-text text-transparent">
            {home.heroLine3}
          </span>
        </h1>

        <p className="mt-7 max-w-xl text-sm leading-7 text-zinc-300 md:mt-8 md:text-lg md:text-zinc-400">
          {home.heroDescription}
        </p>

        {/* HERO BUTTONS */}

        <div className="mt-8 flex flex-wrap gap-3 md:mt-10 md:gap-4">
          <a
            href="#watch"
            className="rounded-full bg-white px-6 py-3.5 text-xs font-bold text-black shadow-[0_0_0_0_rgba(255,46,136,0)] transition hover:bg-violet-100 hover:shadow-[0_0_28px_rgba(255,46,136,0.35)] sm:px-7 sm:py-4 sm:text-sm"
          >
            {home.exploreArchive}
          </a>

          <a
            href="#about"
            className="rounded-full border border-white/30 bg-black/10 px-6 py-3.5 text-xs font-bold text-white transition hover:bg-white/10 sm:px-7 sm:py-4 sm:text-sm"
          >
            {home.aboutProject}
          </a>

          <Link
            href="/start-here"
            className="rounded-full border border-fuchsia-300/45 bg-fuchsia-500/15 px-6 py-3.5 text-xs font-bold text-white transition hover:bg-fuchsia-500/25 sm:px-7 sm:py-4 sm:text-sm"
          >
            {pt ? "Novo por aqui? Comece aqui" : "New here? Start here"}
          </Link>
        </div>

        {/* NOW: next event and newest video */}

        {(nextEvent || latest) && (
          <div className="mt-10 grid max-w-3xl gap-2 sm:grid-cols-2 md:mt-14">
            {nextEvent && (
              <Link href={`/schedule/${nextEvent.slug}`} className={quick}>
                <span className="grid h-14 min-w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-hot px-2 text-center font-display text-lg leading-none text-white">{badge}</span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-violet-200">{pt ? "A seguir" : "Next up"}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug group-hover:underline">{localText(nextEvent.title_pt, nextEvent.title_en, locale)}</span>
                  {nextEvent.time_kind === "timed" && <LiveCountdown target={nextEvent.starts_at} locale={locale} className="mt-1 text-xs text-hot-soft" />}
                </span>
              </Link>
            )}
            {latest && (
              <Link href={latest.href} className={quick}>
                <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl">
                  <YouTubeThumbnail videoId={latest.youtube_video_id} thumbnailUrl={latest.thumbnail_url} alt="" sizes="100px" fallbackGradient="from-purple-950 to-black" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-hot-soft"><span className="h-1.5 w-1.5 rounded-full bg-hot" aria-hidden="true" />{pt ? "Novo no arquivo" : "New in the archive"}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug group-hover:underline">{latest.title}</span>
                </span>
              </Link>
            )}
          </div>
        )}

        {/* ARCHIVE STATS (real numbers from the archive) */}

        <dl className="mt-8 grid w-full max-w-2xl grid-cols-3 gap-2 border-t border-white/10 pt-6 sm:gap-6 md:mt-12 md:pt-7">
          {statItems.map((item) => (
            <div key={item.label} className="flex min-w-0 flex-col-reverse">
              <dt className="mt-2 break-words text-[9px] font-bold tracking-widest text-zinc-400 sm:text-xs">{item.label}</dt>
              <dd className="font-display text-2xl leading-none tabular-nums sm:text-4xl">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
