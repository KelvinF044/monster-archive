"use client";

import Link from "next/link";

import { accentOf, AwardList, CreditList, ListenLinks, longDate, panel, pick, pill, plays, ReleasePicture, Sources } from "@/components/discography/shared";
import { useLanguage } from "@/components/LanguageProvider";
import ShareButton from "@/components/ShareButton";
import type { Release } from "@/lib/discography/content";
import { isUpcoming, releaseLength } from "@/lib/discography/format";
import type { TrackRow } from "@/lib/discography/model";
import type { Trophy } from "@/lib/trophies/data";

type Neighbor = { slug: string; title: string } | null;

function TrackItem({ row, number, pt }: { row: TrackRow; number: number; pt: boolean }) {
  const name = row.songs.length === 1
    ? <Link href={`/songs/${row.songs[0].slug}`} className="font-bold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-purple-400">{row.title}</Link>
    : <span className="font-bold text-white">{row.title}</span>;
  return (
    <>
      {row.block ? <li className="bg-white/[0.04] px-4 py-2 text-xs font-bold text-fuchsia-200">{pick(row.block, pt)}</li> : null}
      <li className="px-4 py-3">
        <div className="flex items-baseline gap-3">
          <span className="w-6 shrink-0 text-right font-display text-lg tabular-nums text-zinc-500">{number}</span>
          <div className="min-w-0 flex-1">
            <p className="break-words">
              {name}
              {row.isTitle ? <span className="ml-2 inline-block rounded-full bg-(--accent)/20 px-2 py-0.5 align-middle text-[11px] font-bold text-(--accent)">{pt ? "Faixa-título" : "Title track"}</span> : null}
            </p>
            {row.songs.length > 1 ? (
              <p className="mt-1 text-xs text-zinc-400">{row.songs.map((song, index) => <span key={song.slug}>{index ? " · " : ""}<Link href={`/songs/${song.slug}`} className="underline-offset-4 hover:underline">{song.title}</Link></span>)}</p>
            ) : null}
            {row.credits ? (
              <details className="group/credits mt-1">
                <summary className="inline-flex min-h-8 cursor-pointer items-center text-xs font-bold text-violet-300 marker:content-none hover:underline focus-visible:outline-2 focus-visible:outline-purple-400 [&::-webkit-details-marker]:hidden">
                  {pt ? "Quem escreveu" : "Who wrote it"}<span aria-hidden="true" className="ml-1 transition group-open/credits:rotate-90">›</span>
                </summary>
                <div className="pb-1 pt-2"><CreditList credits={row.credits} pt={pt} /></div>
              </details>
            ) : null}
          </div>
          <div className="shrink-0 text-right text-sm tabular-nums text-zinc-400">
            {row.length ? <span className="block">{row.length}</span> : null}
            {row.plays ? <span className="block text-xs text-zinc-500">{plays(row.plays, pt)}<span className="sr-only"> {pt ? "reproduções no Spotify" : "plays on Spotify"}</span></span> : null}
          </div>
        </div>
      </li>
    </>
  );
}

export default function ReleaseView({ release, tracks, readOn, awards, mvHref, previous, next, today }: {
  release: Release; tracks: TrackRow[]; readOn: string | null; awards: Trophy[]; mvHref: string | null; previous: Neighbor; next: Neighbor; today: string;
}) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const length = releaseLength(release.tracks);
  const soon = isUpcoming(release, today);
  const showPlays = Boolean(readOn) && tracks.some((track) => track.plays);

  return (
    <main style={accentOf(release)} className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-5xl px-6 pb-16 pt-8 md:pt-12">
        <Link href="/discography" className="inline-flex min-h-10 items-center text-sm font-bold text-violet-300 hover:underline">← {pt ? "Discografia" : "Discography"}</Link>
        <header className="mt-3 grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div className="overflow-hidden rounded-2xl ring-1 ring-(--accent)/40"><ReleasePicture release={release} sizes="(max-width: 767px) 100vw, 540px" priority /></div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-(--accent)">{pick(release.label, pt)}</p>
            <h1 className="mt-2 break-words text-4xl leading-[1.05] md:text-5xl">{release.title}</h1>
            <p className="mt-3 text-sm text-zinc-300">
              {soon ? <strong className="text-fuchsia-300">{pt ? "Sai em " : "Out on "}</strong> : null}{longDate(release.date, pt)}
              {tracks.length > 1 ? ` · ${tracks.length} ${pt ? "faixas" : "tracks"}` : ""}{length ? ` · ${length}` : ""}
            </p>
            {release.dates?.length ? <p className="mt-1 text-sm text-zinc-400">{release.dates.map((item) => `${pick(item.label, pt)}: ${longDate(item.date, pt)}`).join(" · ")}</p> : null}
            <p className="mt-4 leading-7 text-zinc-200">{pick(release.about, pt)}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {mvHref ? <Link href={mvHref} className="inline-flex min-h-10 items-center rounded-full bg-white px-5 text-sm font-bold text-black transition hover:bg-fuchsia-100 focus-visible:outline-2 focus-visible:outline-purple-400">▶&nbsp; {pt ? "Ver o MV" : "Watch the M/V"}</Link> : null}
              <ListenLinks links={release.links} pt={pt} />
              <ShareButton path={`/discography/${release.slug}`} title={`${release.title} · BABYMONSTER`} />
            </div>
          </div>
        </header>

        <section aria-labelledby="release-tracks" className="mt-12">
          <h2 id="release-tracks" className="text-3xl text-white">{pt ? "Faixas" : "Tracks"}</h2>
          <ol className={`mt-4 divide-y divide-white/[0.07] overflow-hidden ${panel}`}>
            {tracks.map((row, index) => <TrackItem key={`${index}-${row.title}`} row={row} number={index + 1} pt={pt} />)}
          </ol>
          {showPlays ? <p className="mt-2 text-xs text-zinc-500">{pt ? `O número menor é o total de reproduções no Spotify até ${longDate(readOn!, pt)}. Fonte: kworb.net.` : `The smaller number is the total of Spotify plays up to ${longDate(readOn!, pt)}. Source: kworb.net.`}</p> : null}
        </section>

        {release.editions?.length ? (
          <section aria-labelledby="release-editions" className="mt-10">
            <h2 id="release-editions" className="text-3xl text-white">{pt ? "Versões físicas" : "Physical versions"}</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {release.editions.map((edition) => <li key={edition.en} className={`px-4 py-3 text-sm leading-6 text-zinc-200 ${panel}`}>{pick(edition, pt)}</li>)}
            </ul>
            <p className="mt-2 text-xs text-zinc-500">{pt ? "Lojas podem ter edições próprias, que não entram nesta lista." : "Shops may have their own editions, not listed here."}</p>
          </section>
        ) : null}

        {awards.length ? (
          <section aria-labelledby="release-awards" className="mt-10">
            <h2 id="release-awards" className="text-3xl text-white">{pt ? "Prêmios e certificados" : "Awards and certifications"}</h2>
            <div className="mt-4"><AwardList awards={awards} pt={pt} /></div>
          </section>
        ) : null}

        <nav aria-label={pt ? "Outros lançamentos" : "Other releases"} className="mt-12 grid grid-cols-2 gap-3">
          {previous ? <Link href={`/discography/${previous.slug}`} className={`${pill} min-h-14 !rounded-2xl`}><span className="min-w-0"><span className="block text-xs font-normal text-zinc-400">← {pt ? "Antes" : "Before"}</span><span className="block truncate">{previous.title}</span></span></Link> : <span />}
          {next ? <Link href={`/discography/${next.slug}`} className={`${pill} min-h-14 justify-end !rounded-2xl text-right`}><span className="min-w-0"><span className="block text-xs font-normal text-zinc-400">{pt ? "Depois" : "After"} →</span><span className="block truncate">{next.title}</span></span></Link> : null}
        </nav>

        <Sources sources={release.sources} pt={pt}>{pt ? "O Monster Archive é um site de fãs, sem ligação com a YG." : "Monster Archive is a fan site, not related to YG."}</Sources>
      </div>
    </main>
  );
}
