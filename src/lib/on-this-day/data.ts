import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { members } from "@/data/members";
import { RELEASES } from "@/lib/discography/content";
import type { Moment } from "@/lib/on-this-day/model";

type VideoRow = {
  id: string; slug: string; title: string; youtube_video_id: string; thumbnail_url: string | null; published_at: string;
  watch_video_collections: { watch_collections: { slug: string } }[];
};

/** Releases and birthdays come from the site's own files. */
const fixedMoments: Moment[] = [
  ...RELEASES.map((release): Moment => ({
    id: `release:${release.slug}`, kind: "release", date: release.date, titlePt: release.title, titleEn: release.title,
    detailPt: release.label.pt, detailEn: release.label.en, href: `/discography/${release.slug}`,
    youtubeId: release.kind === "live" ? null : release.videoId ?? null,
  })),
  ...members.map((member): Moment => ({
    id: `birthday:${member.slug}`, kind: "birthday", date: member.birthday, titlePt: `Aniversário da ${member.name}`, titleEn: `${member.name}'s birthday`, member: member.name, href: `/members/${member.slug}`,
  })),
];

/** Everything published on the site with a date. With `dates`, only those days are read (used by the Home). */
export async function loadMoments(db: SupabaseClient, now: Date, dates?: string[]): Promise<Moment[]> {
  if (dates && !dates.length) return [];
  let videos = db.from("watch_videos")
    .select("id, slug, title, youtube_video_id, thumbnail_url, published_at, watch_video_collections!inner(watch_collections!inner(slug, is_active))")
    .eq("status", "published").eq("watch_video_collections.watch_collections.is_active", true).not("published_at", "is", null);
  let wins = db.from("trophies").select("id, kind, ceremony, category, category_pt, work, award_date").eq("is_published", true).not("award_date", "is", null);
  let events = db.from("agenda_events").select("id, slug, title_pt, title_en, starts_on").eq("status", "published").lte("published_at", now.toISOString())
    .in("event_status", ["confirmed", "completed", "rescheduled"]).not("starts_on", "is", null);
  let news = db.from("public_news_feed").select("id, slug, title_pt, title_en, display_date").not("display_date", "is", null);
  if (dates) {
    videos = videos.in("published_at", dates);
    wins = wins.in("award_date", dates);
    events = events.in("starts_on", dates);
    news = news.in("display_date", dates);
  }
  const [videoRows, winRows, eventRows, newsRows] = await Promise.all([
    videos.order("published_at", { ascending: false }).limit(1000), wins.limit(500),
    events.order("starts_on", { ascending: false }).limit(1000), news.order("display_date", { ascending: false }).limit(1000),
  ]);
  // One part that fails (a table still missing in a new environment, for example) does not hide the others.
  for (const result of [videoRows, winRows, eventRows, newsRows]) if (result.error) console.error("On this day: could not read part of the archive:", result.error.message);

  const collectionOf = (row: VideoRow) => {
    const slugs = row.watch_video_collections.map((link) => link.watch_collections.slug);
    return slugs.includes("music-videos") ? "music-videos" : slugs[0];
  };
  const wanted = dates ? new Set(dates.map((date) => date.slice(5))) : null;
  return [
    ...fixedMoments.filter((moment) => !wanted || wanted.has(moment.date.slice(5))),
    ...((videoRows.data ?? []) as unknown as VideoRow[]).map((row): Moment => {
      const collection = collectionOf(row);
      return {
        id: `video:${row.id}`, kind: collection === "music-videos" ? "mv" : ["music-show-stages", "live-events", "awards"].includes(collection) ? "stage" : "video",
        date: row.published_at.slice(0, 10), titlePt: row.title, titleEn: row.title, youtubeId: row.youtube_video_id, thumbnail: row.thumbnail_url,
        href: `/watch/${encodeURIComponent(collection)}/${encodeURIComponent(row.slug)}`,
      };
    }),
    ...(winRows.data ?? []).map((row): Moment => ({
      id: `trophy:${row.id}`, kind: row.kind === "music_show" ? "win" : "award", date: row.award_date,
      // Without a song or album in the name, the category says more than the ceremony ("YouTube").
      ...(row.work
        ? { titlePt: `${row.ceremony}: ${row.work}`, titleEn: `${row.ceremony}: ${row.work}`, detailPt: row.category_pt ?? row.category, detailEn: row.category }
        : { titlePt: row.category_pt ?? row.category ?? row.ceremony, titleEn: row.category ?? row.ceremony, detailPt: row.ceremony, detailEn: row.ceremony }), href: `/status/trophies?tipo=${row.kind}`,
    })),
    ...(eventRows.data ?? []).map((row): Moment => ({
      id: `event:${row.id}`, kind: "event", date: row.starts_on, titlePt: row.title_pt || row.title_en || "", titleEn: row.title_en || row.title_pt || "", href: `/schedule/${encodeURIComponent(row.slug)}`,
    })),
    ...(newsRows.data ?? []).map((row): Moment => ({
      id: `news:${row.id}`, kind: "news", date: String(row.display_date).slice(0, 10), titlePt: row.title_pt || row.title_en || "", titleEn: row.title_en || row.title_pt || "", href: `/news/${encodeURIComponent(row.slug)}`,
    })),
  ];
}
