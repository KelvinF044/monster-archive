import { NextRequest, NextResponse } from "next/server";

import { eraAccent } from "@/lib/design/colors";
import { loadClips } from "@/lib/discography/data";
import { appearances, songBySlug, songClips } from "@/lib/discography/model";
import { shareCard, wantsPortuguese } from "@/lib/share-card";
import { youtubeThumbnail } from "@/lib/seo";
import { createStatelessAuthClient } from "@/lib/supabase/server";

/** Link preview of a song. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const song = songBySlug((await params).slug);
  if (!song) return new NextResponse("Not found", { status: 404 });
  const pt = wantsPortuguese(request.nextUrl);
  const first = appearances(song.slug)[0].release;
  const mv = songClips(song, await loadClips(createStatelessAuthClient()).catch(() => [])).mv[0];
  return shareCard({
    eyebrow: pt ? "Música do BABYMONSTER" : "BABYMONSTER song",
    title: song.title,
    lines: [first.title === song.title ? first.date.slice(0, 4) : `${first.title} · ${first.date.slice(0, 4)}`],
    image: mv ? { url: youtubeThumbnail(mv.youtubeId), shape: "wide" } : null,
    accent: eraAccent(first.accent),
  });
}
