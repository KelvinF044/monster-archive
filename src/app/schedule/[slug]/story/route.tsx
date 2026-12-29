import { NextRequest, NextResponse } from "next/server";

import { showStory } from "@/components/story/show-story";
import { storyLang } from "@/components/story/texts";
import { eraAccent } from "@/lib/design/colors";
import { eventEra, eventStory, type StoryEvent } from "@/lib/editorial/event-story";
import { validSlug } from "@/lib/editorial/model";
import { isBeta, type Lang } from "@/lib/i18n/config";
import { createTranslate } from "@/lib/i18n/translate";
import { youtubeThumbnail } from "@/lib/seo";
import { createStatelessAuthClient } from "@/lib/supabase/server";
import { shortContentTexts } from "@/lib/translations/content";

type Db = ReturnType<typeof createStatelessAuthClient>;

/** Color and official M/V picture of the event's era. The card has a version without them, so a failure here is only logged. */
async function eraLook(db: Db, event: StoryEvent): Promise<{ accent?: string; image?: string }> {
  try {
    const eras = await db.from("watch_eras").select("id,slug,name").eq("is_active", true).abortSignal(AbortSignal.timeout(3000));
    if (eras.error) throw eras.error;
    const era = eventEra(event, eras.data ?? []);
    if (!era) return {};
    const accent = eraAccent(era.slug);
    const videos = await db.from("watch_videos")
      .select("title,youtube_video_id,watch_video_collections!inner(watch_collections!inner(slug))")
      .eq("status", "published").eq("era_id", era.id).eq("watch_video_collections.watch_collections.slug", "music-videos")
      .order("published_at").abortSignal(AbortSignal.timeout(3000));
    if (videos.error) console.error("Story card M/V could not be read:", videos.error.message);
    const mv = videos.data?.find((video) => /M\/V|MV\b/i.test(video.title)) ?? videos.data?.[0];
    return { accent, image: mv?.youtube_video_id ? youtubeThumbnail(mv.youtube_video_id) : undefined };
  } catch (error) {
    console.error("Story card era could not be read:", error);
    return {};
  }
}

/** Korean or Japanese title already kept in the database. Shows and festivals keep their English names, and so does any title without a translation in time. */
async function storyTitle(event: StoryEvent, title: string, lang: Lang) {
  if (!isBeta(lang) || event.category === "concert" || event.category === "festival") return title;
  try {
    const late = new Promise<null>((resolve) => setTimeout(resolve, 3000, null));
    const content = await Promise.race([shortContentTexts(lang), late]);
    return createTranslate(lang, content?.texts).en(title);
  } catch (error) {
    console.error("Story card title translation could not be read:", error);
    return title;
  }
}

/** Story image with the D-day countdown of one published event. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!validSlug(slug)) return new NextResponse("Not found", { status: 404 });
  const lang = storyLang(request.nextUrl.searchParams.get("lang"));
  const db = createStatelessAuthClient();
  const { data } = await db.from("agenda_events")
    .select("category,title_pt,title_en,location,venue_name,starts_on,ends_on,timezone,event_status,era_id")
    .eq("slug", slug).eq("status", "published").lte("published_at", new Date().toISOString()).maybeSingle<StoryEvent>();
  if (!data) return new NextResponse("Not found", { status: 404 });

  const story = eventStory(data, lang, new Date());
  const [title, look] = await Promise.all([storyTitle(data, story.title, lang), eraLook(db, data)]);
  return showStory({ ...story, title, ...look });
}
