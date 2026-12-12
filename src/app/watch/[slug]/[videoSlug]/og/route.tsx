import { NextRequest, NextResponse } from "next/server";

import { youtubeThumbnail } from "@/lib/seo";
import { shareCard, wantsPortuguese } from "@/lib/share-card";
import { createStatelessAuthClient } from "@/lib/supabase/server";

/** Link preview of a video page: the YouTube thumbnail framed, with the title and collection. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string; videoSlug: string }> }) {
  const { slug, videoSlug } = await params;
  if (slug.length > 200 || videoSlug.length > 200) return new NextResponse("Not found", { status: 404 });
  const pt = wantsPortuguese(request.nextUrl);
  const db = createStatelessAuthClient();
  const [{ data: collection }, { data: video }] = await Promise.all([
    db.from("watch_collections").select("title").eq("slug", slug).eq("is_active", true).maybeSingle(),
    db.from("watch_videos").select("title, youtube_video_id, published_at").eq("slug", videoSlug).eq("status", "published").maybeSingle(),
  ]);
  if (!collection || !video) return new NextResponse("Not found", { status: 404 });
  const date = video.published_at
    ? new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Seoul" }).format(new Date(video.published_at))
    : "";
  return shareCard({
    eyebrow: collection.title,
    title: video.title.slice(0, 90),
    lines: [date, pt ? "Assista no Monster Archive" : "Watch on Monster Archive"],
    // The sharp 1280x720 thumbnail when YouTube has one, otherwise the standard one.
    image: video.youtube_video_id
      ? { url: `https://i.ytimg.com/vi/${video.youtube_video_id}/maxresdefault.jpg`, fallbackUrl: youtubeThumbnail(video.youtube_video_id), shape: "wide" }
      : null,
  });
}
