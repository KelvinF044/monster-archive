"use client";

import Link from "next/link";
import { useState } from "react";

import { accentOf, longDate, panel, pick, pill, plays, ReleasePicture } from "@/components/discography/shared";
import { useLanguage } from "@/components/LanguageProvider";
import ShareButton from "@/components/ShareButton";
import { isUpcoming, releaseGroup, type ReleaseGroup } from "@/lib/discography/format";
import type { ReleaseCardData, SongRow } from "@/lib/discography/model";

const GROUPS: { id: ReleaseGroup; anchor: string; pt: string; en: string }[] = [
  { id: "albums", anchor: "albuns", pt: "Álbuns", en: "Albums" },
  { id: "singles", anchor: "singles", pt: "Singles", en: "Singles" },
  { id: "japan", anchor: "japao", pt: "Japão e ao vivo", en: "Japan and live" },
];

function ReleaseCard({ release, today, pt }: { release: ReleaseCardData; today: string; pt: boolean }) {
  const soon = isUpcoming(release, today);
  return (
    <li style={accentOf(release)}>
      <Link href={`/discography/${release.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-(--accent)/60 focus-visible:outline-2 focus-visible:outline-(--accent)">
        <ReleasePicture release={release} sizes="(max-width: 639px) 50vw, (max-width: 1279px) 33vw, 300px" />
        <span className="flex flex-1 flex-col p-3 sm:p-4">
          <span className="text-xs font-bold text-(--accent)">{pick(release.label, pt)}</span>
          <span className="mt-1 block break-words font-display text-lg leading-tight text-white group-hover:underline sm:text-2xl">{release.title}</span>
          <span className="mt-auto block pt-2 text-xs text-zinc-400">
            {soon ? <strong className="text-fuchsia-300">{pt ? "Sai em " : "Out on "}</strong> : null}{longDate(release.date, pt)}
            {release.trackCount > 1 ? ` · ${release.trackCount} ${pt ? "faixas" : "tracks"}` : ""}
          </span>
        </span>
      </Link>
    </li>
  );
}

export default function DiscographyView({ releases, songs, readOn, today }: { releases: ReleaseCardData[]; songs: SongRow[]; readOn: string | null; today: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [order, setOrder] = useState<"plays" | "date">(readOn ? "plays" : "date");
  const title = pt ? "Discografia" : "Discography";
  const albums = releases.filter((release) => releaseGroup(release) === "albums" && !isUpcoming(release, today)).length;
  const listed = [...songs].sort((a, b) => (order === "plays" ? b.total - a.total : b.firstDate.localeCompare(a.firstDate)));

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-10 md:pt-16">
        <header>
          <p className="text-xs font-bold tracking-[0.3em] text-fuchsia-300">BABYMONSTER</p>
          <h1 className="mt-3 text-5xl leading-[1.05] md:text-7xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-7 text-zinc-300">
            {pt ? `Os ${albums} álbuns oficiais e as ${songs.length} músicas do grupo: faixas, versões, quem escreveu e onde ouvir.` : `The group's ${albums} official albums and ${songs.length} songs: tracks, versions, who wrote them and where to listen.`}
          </p>
          <div className="mt-5"><ShareButton path="/discography" title={`${title} · BABYMONSTER`} /></div>
        </header>

        <nav aria-label={pt ? "Partes da página" : "Parts of the page"} className="-mx-6 mt-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {GROUPS.map((group) => <a key={group.id} href={`#${group.anchor}`} className={`${pill} shrink-0`}>{pt ? group.pt : group.en}</a>)}
          <a href="#musicas" className={`${pill} shrink-0`}>{pt ? "Todas as músicas" : "All songs"}</a>
        </nav>

        {GROUPS.map((group) => (
          <section key={group.id} id={group.anchor} aria-labelledby={`disc-${group.id}`} className="mt-12 scroll-mt-24">
            <h2 id={`disc-${group.id}`} className="text-3xl text-white md:text-4xl">{pt ? group.pt : group.en}</h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 xl:gap-4">
              {releases.filter((release) => releaseGroup(release) === group.id).reverse().map((release) => <ReleaseCard key={release.slug} release={release} today={today} pt={pt} />)}
            </ul>
          </section>
        ))}

        <section id="musicas" aria-labelledby="disc-songs" className="mt-14 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="disc-songs" className="text-3xl text-white md:text-4xl">{pt ? "Todas as músicas" : "All songs"}</h2>
            {readOn ? (
              <div role="group" aria-label={pt ? "Ordenar músicas" : "Sort songs"} className="flex gap-1 rounded-full border border-white/12 p-1">
                {(["plays", "date"] as const).map((value) => (
                  <button key={value} type="button" aria-pressed={order === value} onClick={() => setOrder(value)}
                    className={`min-h-9 rounded-full px-4 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-purple-400 ${order === value ? "bg-white text-black" : "text-zinc-300 hover:text-white"}`}>
                    {value === "plays" ? (pt ? "Mais ouvidas" : "Most played") : pt ? "Mais novas" : "Newest"}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <ul className={`mt-5 divide-y divide-white/[0.07] overflow-hidden md:columns-2 md:gap-0 md:divide-y-0 ${panel}`}>
            {listed.map((song) => (
              <li key={song.slug} style={accentOf(song)} className="break-inside-avoid md:border-b md:border-white/[0.07]">
                <Link href={`/songs/${song.slug}`} className="group flex min-h-14 items-center gap-3 px-4 py-2.5 transition hover:bg-white/[0.04] focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-purple-400">
                  <span aria-hidden="true" className="h-8 w-1 shrink-0 rounded-full bg-(--accent)" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-white group-hover:underline">{song.title}</span>
                    <span className="block truncate text-xs text-zinc-400">{song.firstTitle === song.title ? "" : `${song.firstTitle} · `}{song.firstDate.slice(0, 4)}</span>
                  </span>
                  {song.total ? <span className="shrink-0 text-sm tabular-nums text-zinc-300">{song.partial ? (pt ? "mais de " : "over ") : ""}{plays(song.total, pt)}<span className="sr-only"> {pt ? "reproduções no Spotify" : "plays on Spotify"}</span></span> : null}
                </Link>
              </li>
            ))}
          </ul>
          {readOn ? (
            <p className="mt-3 text-xs leading-5 text-zinc-500">
              {pt ? `Os números são as reproduções no Spotify até ${longDate(readOn, pt)}, somando as versões de cada música que aparecem na discografia. Fonte: kworb.net.` : `The numbers are Spotify plays up to ${longDate(readOn, pt)}, adding up the versions of each song in the discography. Source: kworb.net.`}
            </p>
          ) : null}
        </section>

        <p className="mt-10 max-w-3xl text-sm leading-6 text-zinc-400">
          {pt ? "Faixas, datas e tipos seguem as páginas oficiais da " : "Tracks, dates and types follow the official pages of "}
          <a href="https://ygfamily.com/en/artists/babymonster/discography" target="_blank" rel="noopener noreferrer" className="text-violet-300 underline-offset-4 hover:underline">YG Entertainment</a>
          {pt ? " e da Sony Music Japan. Cada página tem as próprias fontes. As imagens são dos MVs no YouTube: as capas oficiais pertencem à YG e não ficam aqui." : " and Sony Music Japan. Each page lists its own sources. The pictures come from the M/Vs on YouTube: the official covers belong to YG and are not kept here."}
        </p>
      </div>
    </main>
  );
}
