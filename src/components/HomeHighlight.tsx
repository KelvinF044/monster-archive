"use client";

import { useMemo, type CSSProperties } from "react";

import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import ShareButton from "@/components/ShareButton";
import Link from "@/components/SiteLink";
import { longDate } from "@/components/discography/shared";
import { haptic } from "@/lib/app/native";
import { saveCookieChoice, useCookieChoice } from "@/lib/design/cookie-choice";
import { HIGHLIGHT_COOKIE, type HomeHighlight as Highlight } from "@/lib/home/highlight";

// Fixed seed: the same paper bits on the server and in the browser, only along the top edge.
const PAPER = (() => {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = ["#8b5cf6", "#ff2e88", "#fde68a", "#7dd3fc", "#ffffff"];
  return Array.from({ length: 26 }, (_, index): CSSProperties => ({
    left: `${(random() * 100).toFixed(1)}%`, top: Math.round(random() * 20) - 6, width: 4 + Math.round(random() * 5), height: 7 + Math.round(random() * 7),
    background: colors[index % colors.length], rotate: `${Math.round(random() * 360)}deg`, opacity: +(0.4 + random() * 0.45).toFixed(2),
  }));
})();

/** Home card that celebrates a big mark on Spotify, with the songs that built it. It leaves by itself on its last day. */
export default function HomeHighlight({ highlight, closed }: { highlight: Highlight; closed: string }) {
  const { t } = useLanguage();
  const hidden = useCookieChoice(HIGHLIGHT_COOKIE, closed) === highlight.id;
  const { full, short } = useMemo(() => {
    const compact = new Intl.NumberFormat(t.tag, { notation: "compact", maximumFractionDigits: 2 });
    // Whole millions, rounded down: a song is never shown above what it has.
    return { full: new Intl.NumberFormat(t.tag), short: (plays: number) => compact.format(Math.floor(plays / 1e6) * 1e6) };
  }, [t]);
  if (hidden) return null;

  const goal = full.format(highlight.goal);
  const headline = t("BABYMONSTER passou de {goal} de streams no Spotify!", "BABYMONSTER passed {goal} streams on Spotify!", { goal });
  return (
    <section aria-labelledby="home-highlight-title" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_15%_0%,rgba(139,92,246,0.45),transparent_55%),radial-gradient(circle_at_100%_100%,rgba(255,46,136,0.28),transparent_50%)] bg-[#0c0914] p-5 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {PAPER.map((style, index) => <i key={index} className={`absolute rounded-xs ${index >= 14 ? "hidden sm:block" : ""}`} style={style} />)}
        </div>
        <div className="absolute right-2 top-2 z-10">
          <button
            type="button"
            onClick={() => {
              haptic();
              saveCookieChoice(HIGHLIGHT_COOKIE, highlight.id);
            }}
            aria-label={t("Fechar destaque", "Close highlight")}
            className="tap-target flex h-11 w-11 items-center justify-center rounded-full bg-black/30 text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="relative grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-9 lg:pr-12">
          <div className="min-w-0">
            <p className="pr-10 text-xs font-bold uppercase tracking-[0.18em] text-violet-300">{t("Marco do BABYMONSTER", "BABYMONSTER milestone")}</p>
            <h2 id="home-highlight-title" className="mt-2 text-white">
              <span className="home-highlight-number block font-display whitespace-nowrap text-[clamp(2.2rem,12.4vw,6rem)] leading-none tabular-nums lg:text-[clamp(4rem,6.4vw,5.6rem)]">
                {t("+{goal}", "{goal}+", { goal })}
              </span>
              <span className="mt-2 block text-lg font-extrabold sm:text-xl">{t("de streams no Spotify", "streams on Spotify")}</span>
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-300">
              {t("Um número feito de play em play. {count} músicas já passaram de 100 milhões.", "A number built one play at a time. {count} songs are already past 100 million.", { count: highlight.songs.length })}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href="/status/charts" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-black text-black transition hover:bg-violet-100">
                <Icon name="chart" />{t("Ver os números", "See the numbers")}
              </Link>
              <ShareButton path="/status/charts" title={headline} compact />
            </div>
          </div>

          <div className="min-w-0">
            <ol className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {highlight.songs.map((song) => (
                <li key={song.slug}>
                  <Link
                    href={`/songs/${song.slug}`}
                    className="group relative block aspect-[16/11] overflow-hidden rounded-xl bg-[#1b1330] ring-1 ring-white/10 transition hover:ring-violet-300/70 focus-visible:outline-2 focus-visible:outline-purple-400 sm:aspect-[16/10] sm:rounded-2xl"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${song.videoId}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-15% to-[#07060b]/95" />
                    <span className="absolute inset-x-2 bottom-1.5 sm:inset-x-3 sm:bottom-2">
                      <span className="block font-display text-lg leading-none text-white sm:text-2xl">{short(song.plays)}</span>
                      <span className="mt-1 block truncate text-[11px] font-extrabold leading-tight text-zinc-200">{song.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="relative mt-4 text-[11px] leading-4 text-zinc-400">
          {t("Total: soma do kworb.net com o BATTER UP original no ChartMasters. Músicas: ChartMasters, lido em {date}.", "Total: kworb.net plus the original BATTER UP on ChartMasters. Songs: ChartMasters, read on {date}.", { date: longDate(highlight.readOn, t) })}
        </p>
      </div>
    </section>
  );
}
