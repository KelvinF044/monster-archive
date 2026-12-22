"use client";

import Link from "next/link";

import { accentOf, AwardList, CreditList, ListenLinks, longDate, panel, pick, plays, Sources } from "@/components/discography/shared";
import { useLanguage } from "@/components/LanguageProvider";
import { MilestoneBar } from "@/components/milestones/NextMilestones";
import VideoMilestoneCard from "@/components/milestones/VideoMilestoneCard";
import ShareButton from "@/components/ShareButton";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { formatMilestone } from "@/lib/admin/milestones/format";
import { eraAccent } from "@/lib/design/colors";
import type { Release, Song } from "@/lib/discography/content";
import type { SongClip, VersionRow } from "@/lib/discography/model";
import { formatForecast, formatLeft, type Milestone } from "@/lib/milestones/model";
import type { VideoMilestone } from "@/lib/milestones/youtube";
import type { Trophy } from "@/lib/trophies/data";

const FIRST_STAGES = 6;

function ClipGrid({ clips }: { clips: SongClip[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {clips.map((clip) => (
        <li key={clip.id}>
          <Link href={clip.href} className="group block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-purple-400/60 focus-visible:outline-2 focus-visible:outline-purple-400">
            <YouTubeThumbnail videoId={clip.youtubeId} thumbnailUrl={clip.thumbnail} alt="" showLabels={false} sizes="(max-width: 767px) 50vw, 320px" fallbackGradient="from-purple-950 to-black" />
            <span className="line-clamp-2 p-2.5 text-xs font-bold leading-5 text-zinc-200 group-hover:text-white sm:text-sm">{clip.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function SongView({ song, accent, versions, plays: spotify, uncounted, readOn, links, clips, milestone, awards }: {
  song: Song; accent: Release["accent"]; versions: VersionRow[]; plays: Milestone | null; uncounted: Pick<Release, "title" | "label" | "date"> | null; readOn: string | null; links: Release["links"];
  clips: { mv: SongClip[]; stages: SongClip[]; extras: SongClip[] }; milestone: VideoMilestone | null; awards: Trophy[];
}) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const mv = clips.mv[0] ?? null;
  const studio = versions.filter((version) => !version.live);
  const live = versions.filter((version) => version.live);
  // Without every recording the goal would be wrong, so only the known plays are shown.
  const forecast = spotify && !uncounted ? formatForecast(spotify, pt) : null;

  return (
    <main style={accentOf({ accent })} className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-5xl px-6 pb-16 pt-8 md:pt-12">
        <Link href="/discography#musicas" className="inline-flex min-h-10 items-center text-sm font-bold text-violet-300 hover:underline">← {pt ? "Todas as músicas" : "All songs"}</Link>
        <header className={`mt-3 grid gap-6 ${mv ? "md:grid-cols-[1fr_1.1fr] md:items-center" : ""}`}>
          <div className="min-w-0">
            <p className="text-sm font-bold text-(--accent)">{pt ? "Música do BABYMONSTER" : "BABYMONSTER song"}</p>
            <h1 className="mt-2 break-words text-4xl leading-[1.05] md:text-6xl">{song.title}</h1>
            <p className="mt-3 text-sm text-zinc-300">{longDate(versions[0].date, pt)} · {pick(versions[0].label, pt)}</p>
            {song.about ? <p className="mt-4 leading-7 text-zinc-200">{pick(song.about, pt)}</p> : null}
            <div className="mt-5 flex flex-wrap gap-2">
              <ListenLinks links={links} pt={pt} />
              <ShareButton path={`/songs/${song.slug}`} title={`${song.title} · BABYMONSTER`} />
            </div>
          </div>
          {mv ? (
            <Link href={mv.href} className="group relative block overflow-hidden rounded-2xl ring-1 ring-(--accent)/40 focus-visible:outline-2 focus-visible:outline-(--accent)">
              <YouTubeThumbnail videoId={mv.youtubeId} thumbnailUrl={mv.thumbnail} alt="" showLabels={false} priority sizes="(max-width: 767px) 100vw, 540px" fallbackGradient="from-purple-950 to-black" />
              <span className="absolute inset-0 grid place-items-center"><span className="rounded-full bg-black/75 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/25 transition group-hover:bg-black">▶&nbsp; {pt ? "Ver o MV" : "Watch the M/V"}</span></span>
            </Link>
          ) : null}
        </header>

        {spotify || milestone ? (
          <section aria-labelledby="song-numbers" className="mt-12">
            <h2 id="song-numbers" className="text-3xl text-white">{pt ? "Números" : "Numbers"}</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2 [&>section]:mt-0 [&>section]:max-w-none">
              {spotify ? (
                <div className={`p-4 sm:p-5 ${panel}`}>
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="font-display text-2xl leading-none tabular-nums text-white sm:text-3xl">{new Intl.NumberFormat(pt ? "pt-BR" : "en-US").format(spotify.total)}</span>
                    <span className="text-xs text-zinc-400">{pt ? "reproduções no Spotify" : "plays on Spotify"}</span>
                  </p>
                  {uncounted ? (
                    <p className="mt-3 text-sm leading-6 text-zinc-300">
                      {pt ? `O total real é maior: falta ${uncounted.title} (${pick(uncounted.label, pt).toLowerCase()}, ${uncounted.date.slice(0, 4)}), que a fonte não informa.` : `The real total is higher: ${uncounted.title} (${pick(uncounted.label, pt).toLowerCase()}, ${uncounted.date.slice(0, 4)}) is missing, because the source does not list it.`}
                    </p>
                  ) : (
                    <>
                      <div className="mt-3"><MilestoneBar percent={spotify.percent} color={eraAccent(accent)} /></div>
                      <p className="mt-3 text-sm text-zinc-300">
                        {pt ? "Próximo marco: " : "Next milestone: "}<strong className="text-white">{formatMilestone(spotify.goal, pt ? "pt-BR" : "en")}</strong>. {formatLeft(spotify.missing, pt)}{forecast ? `, ${forecast}` : ""}.
                      </p>
                    </>
                  )}
                  <p className="mt-2 text-xs leading-5 text-zinc-500">{forecast ? (pt ? "Previsão nossa, pela média da última semana. " : "Our own forecast, from last week's average. ") : ""}{pt ? `Soma das versões${uncounted ? " com número" : ""} listadas abaixo, até ${longDate(readOn!, pt)}. Fonte: kworb.net.` : `Sum of the versions${uncounted ? " with a number" : ""} listed below, up to ${longDate(readOn!, pt)}. Source: kworb.net.`}</p>
                </div>
              ) : null}
              {milestone ? <VideoMilestoneCard data={milestone} color={eraAccent(accent)} pt={pt} /> : null}
            </div>
          </section>
        ) : null}

        {song.credits ? (
          <section aria-labelledby="song-credits" className="mt-10">
            <h2 id="song-credits" className="text-3xl text-white">{pt ? "Quem escreveu" : "Who wrote it"}</h2>
            <div className={`mt-4 p-4 sm:p-5 ${panel}`}><CreditList credits={song.credits} pt={pt} /></div>
          </section>
        ) : null}

        <section aria-labelledby="song-versions" className="mt-10">
          <h2 id="song-versions" className="text-3xl text-white">{pt ? "Onde ela aparece" : "Where it appears"}</h2>
          <ul className={`mt-4 divide-y divide-white/[0.07] overflow-hidden ${panel}`}>
            {[...studio, ...live].map((version, index) => (
              <li key={`${version.releaseSlug}-${index}`}>
                <Link href={`/discography/${version.releaseSlug}`} className="group flex items-baseline gap-3 px-4 py-3 transition hover:bg-white/[0.04] focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-purple-400">
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-bold text-white group-hover:underline">{version.title}{version.live ? <span className="font-normal text-zinc-400"> ({pt ? "ao vivo" : "live"})</span> : null}</span>
                    <span className="block text-xs leading-5 text-zinc-400">{version.releaseTitle === version.title ? "" : `${version.releaseTitle} · `}{pick(version.label, pt)}, {version.date.slice(0, 4)}</span>
                  </span>
                  <span className="shrink-0 text-right text-sm tabular-nums text-zinc-400">
                    {version.length ? <span className="block">{version.length}</span> : null}
                    {version.plays ? <span className="block text-xs text-zinc-500">{plays(version.plays, pt)}<span className="sr-only"> {pt ? "reproduções no Spotify" : "plays on Spotify"}</span></span> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {awards.length ? (
          <section aria-labelledby="song-awards" className="mt-10">
            <h2 id="song-awards" className="text-3xl text-white">{pt ? "Vitórias e certificados" : "Wins and certifications"}</h2>
            <div className="mt-4"><AwardList awards={awards} pt={pt} /></div>
          </section>
        ) : null}

        {clips.stages.length ? (
          <section aria-labelledby="song-stages" className="mt-10">
            <h2 id="song-stages" className="text-3xl text-white">{pt ? "Apresentações" : "Performances"}</h2>
            <div className="mt-4"><ClipGrid clips={clips.stages.slice(0, FIRST_STAGES)} /></div>
            {clips.stages.length > FIRST_STAGES ? (
              <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-violet-300 hover:underline">{pt ? `Ver mais ${clips.stages.length - FIRST_STAGES}` : `See ${clips.stages.length - FIRST_STAGES} more`}</summary><div className="mt-3"><ClipGrid clips={clips.stages.slice(FIRST_STAGES)} /></div></details>
            ) : null}
          </section>
        ) : null}

        {clips.extras.length ? (
          <section aria-labelledby="song-extras" className="mt-10">
            <h2 id="song-extras" className="text-3xl text-white">{pt ? "Bastidores e reações" : "Behind the scenes and reactions"}</h2>
            <div className="mt-4"><ClipGrid clips={clips.extras.slice(0, FIRST_STAGES)} /></div>
            {clips.extras.length > FIRST_STAGES ? (
              <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-violet-300 hover:underline">{pt ? `Ver mais ${clips.extras.length - FIRST_STAGES}` : `See ${clips.extras.length - FIRST_STAGES} more`}</summary><div className="mt-3"><ClipGrid clips={clips.extras.slice(FIRST_STAGES)} /></div></details>
            ) : null}
          </section>
        ) : null}

        <section aria-labelledby="song-lyrics" className={`mt-10 p-4 sm:p-5 ${panel}`}>
          <h2 id="song-lyrics" className="text-xl text-white">{pt ? "E a letra?" : "What about the lyrics?"}</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-300">
            {pt ? "Letras têm direitos autorais, por isso não ficam aqui. O Spotify e o Apple Music mostram a letra licenciada enquanto a música toca, quando ela está disponível." : "Lyrics are protected by copyright, so they are not kept here. Spotify and Apple Music show the licensed lyrics while the song plays, when available."}
          </p>
        </section>

        <Sources sources={song.creditSources ?? []} pt={pt}>{pt ? "Datas e faixas seguem as páginas oficiais, citadas em cada lançamento." : "Dates and tracks follow the official pages, listed on each release."}</Sources>
      </div>
    </main>
  );
}
