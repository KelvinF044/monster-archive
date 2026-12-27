import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import SongView from "@/components/discography/SongView";
import JsonLd from "@/components/JsonLd";
import { PageSkeleton } from "@/components/Skeletons";
import { loadClips, loadStreams } from "@/lib/discography/data";
import { appearances, awardsOf, handCountOf, listenLinks, NO_STREAMS, songBySlug, songClips, songMilestone, uncounted, versionRows } from "@/lib/discography/model";
import { getTranslate } from "@/lib/i18n/server";
import { loadVideoMilestone } from "@/lib/milestones/youtube";
import { babymonster, describe, localizedImage, pageMetadata, SITE_URL } from "@/lib/seo";
import { createStatelessAuthClient } from "@/lib/supabase/server";
import { loadTrophies } from "@/lib/trophies/data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const t = await getTranslate();
  const { locale } = t;
  const song = songBySlug(slug);
  if (!song) return { title: t("Música", "Song"), robots: { index: false } };
  const about = song.about ? `${t.pick(song.about)} ` : "";
  return pageMetadata({
    title: t("{title}, do BABYMONSTER: MV, créditos e apresentações", "{title} by BABYMONSTER: M/V, credits and performances", { title: song.title }),
    description: describe(`${about}${t("Quem escreveu, versões, números e apresentações.", "Who wrote it, versions, numbers and performances.")}`),
    path: `/songs/${song.slug}`,
    image: localizedImage(`/songs/${song.slug}/og`, locale),
  });
}

export default function SongPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SongContent {...props} />
    </Suspense>
  );
}

async function SongContent({ params }: Props) {
  await connection();
  const { slug } = await params;
  const song = songBySlug(slug);
  if (!song) notFound();
  const db = createStatelessAuthClient();
  const [streams, trophies, archive] = await Promise.all([
    loadStreams(db).catch(() => NO_STREAMS),
    loadTrophies(db).catch(() => []),
    loadClips(db).catch((error) => { console.error("Could not load the song videos:", error.message); return []; }),
  ]);
  const clips = songClips(song, archive);
  const milestone = clips.mv[0] ? await loadVideoMilestone(db, clips.mv[0].id).catch(() => null) : null;
  const first = appearances(song.slug)[0].release;
  return (
    <>
      <JsonLd data={{ "@type": "MusicRecording", name: song.title, url: `${SITE_URL}/songs/${song.slug}`, datePublished: first.date, byArtist: babymonster, inAlbum: { "@type": "MusicAlbum", name: first.title, url: `${SITE_URL}/discography/${first.slug}` } }} />
      <SongView
        // videoNot is a pattern and cannot travel to the browser.
        song={{ slug: song.slug, title: song.title, about: song.about, credits: song.credits, creditSources: song.creditSources }}
        accent={first.accent}
        versions={versionRows(song.slug, streams.byTrack)}
        plays={songMilestone(song.slug, streams)}
        uncounted={uncounted(song.slug, streams)}
        byHand={handCountOf(song.slug, streams)}
        readOn={streams.readOn}
        links={listenLinks(song.slug)}
        clips={clips}
        milestone={milestone}
        awards={awardsOf(trophies, "song", song.slug)}
      />
    </>
  );
}
