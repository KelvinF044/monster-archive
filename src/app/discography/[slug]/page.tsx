import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import ReleaseView from "@/components/discography/ReleaseView";
import JsonLd from "@/components/JsonLd";
import { PageSkeleton } from "@/components/Skeletons";
import { RELEASES } from "@/lib/discography/content";
import { loadClips, loadStreams } from "@/lib/discography/data";
import { awardsOf, NO_STREAMS, releaseBySlug, trackRows } from "@/lib/discography/model";
import { getTranslate } from "@/lib/i18n/server";
import { archiveToday } from "@/lib/on-this-day/model";
import { babymonster, describe, localizedImage, pageMetadata, SITE_URL } from "@/lib/seo";
import { createStatelessAuthClient } from "@/lib/supabase/server";
import { loadTrophies } from "@/lib/trophies/data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const t = await getTranslate();
  const { locale } = t;
  const release = releaseBySlug(slug);
  if (!release) return { title: t("Lançamento", "Release"), robots: { index: false } };
  return pageMetadata({
    title: `${release.title}: ${t("{pt} do BABYMONSTER", "BABYMONSTER {toLowerCase}", { pt: release.label.pt, toLowerCase: release.label.en.toLowerCase() })}`,
    description: describe(`${t.pick(release.about)} ${t("Faixas", "Tracks")}: ${release.tracks.map((track) => track.title).join(", ")}.`),
    path: `/discography/${release.slug}`,
    image: localizedImage(`/discography/${release.slug}/og`, locale),
    locale,
  });
}

export default function ReleasePage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReleaseContent {...props} />
    </Suspense>
  );
}

async function ReleaseContent({ params }: Props) {
  await connection();
  const { slug } = await params;
  const release = releaseBySlug(slug);
  if (!release) notFound();
  const db = createStatelessAuthClient();
  // The page works with the site's own files; numbers, awards and the M/V link are extras.
  const [streams, trophies, clips] = await Promise.all([
    loadStreams(db).catch(() => NO_STREAMS),
    loadTrophies(db).catch(() => []),
    release.videoId ? loadClips(db).catch(() => []) : [],
  ]);
  const index = RELEASES.indexOf(release);
  const neighbor = (item: (typeof RELEASES)[number] | undefined) => (item ? { slug: item.slug, title: item.title } : null);
  const album = {
    "@type": "MusicAlbum", name: release.title, url: `${SITE_URL}/discography/${release.slug}`, datePublished: release.date, byArtist: babymonster,
    albumReleaseType: `https://schema.org/${release.kind === "album" || release.kind === "live" ? "AlbumRelease" : release.kind === "mini" ? "EPRelease" : "SingleRelease"}`,
    numTracks: release.tracks.length, track: release.tracks.map((track, position) => ({ "@type": "MusicRecording", position: position + 1, name: track.title })),
  };
  return (
    <>
      <JsonLd data={album} />
      <ReleaseView
        release={release}
        tracks={trackRows(release, streams.byTrack)}
        readOn={streams.readOn}
        awards={awardsOf(trophies, "release", release.slug)}
        mvHref={clips.find((clip) => clip.youtubeId === release.videoId)?.href ?? null}
        previous={neighbor(RELEASES[index - 1])}
        next={neighbor(RELEASES[index + 1])}
        today={archiveToday(new Date())}
      />
    </>
  );
}
