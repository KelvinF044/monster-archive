import { NextRequest, NextResponse } from "next/server";

import { eraAccent } from "@/lib/design/colors";
import { releaseBySlug } from "@/lib/discography/model";
import { shareCard, wantsPortuguese } from "@/lib/share-card";
import { youtubeThumbnail } from "@/lib/seo";

/** Link preview of a release. The picture is the official M/V on YouTube, never the album cover. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const release = releaseBySlug((await params).slug);
  if (!release) return new NextResponse("Not found", { status: 404 });
  const pt = wantsPortuguese(request.nextUrl);
  const year = release.date.slice(0, 4);
  return shareCard({
    eyebrow: pt ? release.label.pt : release.label.en,
    title: release.title,
    lines: [release.tracks.length > 1 ? `${year} · ${release.tracks.length} ${pt ? "faixas" : "tracks"}` : year],
    image: release.videoId && release.kind !== "live" ? { url: youtubeThumbnail(release.videoId), shape: "wide" } : null,
    accent: eraAccent(release.accent),
  });
}
