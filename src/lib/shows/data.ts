import type { SupabaseClient } from "@supabase/supabase-js";

import type { Bilingual, GuideDate, GuideSection, GuideTone, ShowGuide, SongVideo } from "@/lib/shows/model";

const DATE_COLUMNS = "show_guide_dates(event_id, setlist, setlist_source_url, agenda_events(slug, starts_on))";

export const GUIDE_COLUMNS =
  "id, slug, title_pt, title_en, intro_pt, intro_en, venue_name, address, doors_time, show_time, timezone, sections, checklist, tour_songs, tour_songs_note_pt, tour_songs_note_en, tour_songs_source_url, checked_on, is_published, " +
  DATE_COLUMNS;

type SectionRow = { icon?: string; tone?: GuideTone; title_pt?: string; title_en?: string; items?: Bilingual[]; sources?: { name: string; url: string }[] };
type DateRow = { event_id: string; setlist: string[] | null; setlist_source_url: string | null; agenda_events: { slug: string; starts_on: string | null } | null };
type Row = {
  id: string; slug: string; title_pt: string; title_en: string; intro_pt: string | null; intro_en: string | null;
  venue_name: string; address: string; doors_time: string | null; show_time: string | null; timezone: string;
  sections: SectionRow[] | null; checklist: Bilingual[] | null; tour_songs: string[] | null;
  tour_songs_note_pt: string | null; tour_songs_note_en: string | null; tour_songs_source_url: string | null;
  checked_on: string; is_published: boolean; show_guide_dates: DateRow[] | null;
};

const toSection = (section: SectionRow): GuideSection => ({
  icon: section.icon ?? "📌", tone: section.tone ?? "info", titlePt: section.title_pt ?? "", titleEn: section.title_en ?? "",
  items: section.items ?? [], sources: section.sources ?? [],
});

export const fromSection = (section: GuideSection): SectionRow => ({
  icon: section.icon, tone: section.tone, title_pt: section.titlePt, title_en: section.titleEn, items: section.items, sources: section.sources,
});

/** Shows in date order. An event taken out of the agenda no longer comes with the guide. */
function toDates(rows: DateRow[] | null): GuideDate[] {
  return (rows ?? []).flatMap((date): GuideDate[] => date.agenda_events?.starts_on
    ? [{ eventId: date.event_id, eventSlug: date.agenda_events.slug, startsOn: date.agenda_events.starts_on, setlist: date.setlist ?? [], setlistSourceUrl: date.setlist_source_url }]
    : []).sort((a, b) => a.startsOn.localeCompare(b.startsOn));
}

export function toShowGuide(row: Row): ShowGuide {
  return {
    id: row.id, slug: row.slug, titlePt: row.title_pt, titleEn: row.title_en, introPt: row.intro_pt, introEn: row.intro_en,
    venueName: row.venue_name, address: row.address, doorsTime: row.doors_time, showTime: row.show_time, timezone: row.timezone,
    sections: (row.sections ?? []).map(toSection), checklist: row.checklist ?? [], tourSongs: row.tour_songs ?? [],
    tourSongsNotePt: row.tour_songs_note_pt, tourSongsNoteEn: row.tour_songs_note_en, tourSongsSourceUrl: row.tour_songs_source_url,
    checkedOn: row.checked_on, published: row.is_published,
    dates: toDates(row.show_guide_dates),
  };
}

export async function loadGuide(db: SupabaseClient, slug: string): Promise<ShowGuide | null> {
  const { data, error } = await db.from("show_guides").select(GUIDE_COLUMNS).eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error) throw error;
  return data ? toShowGuide(data as unknown as Row) : null;
}

export type GuideCardData = Pick<ShowGuide, "slug" | "titlePt" | "titleEn" | "timezone" | "dates">;

/** Published guides in short form, for the cards on the Home, the agenda and the event pages. */
export async function loadGuideCards(db: SupabaseClient): Promise<GuideCardData[]> {
  const { data, error } = await db.from("show_guides").select(`slug, title_pt, title_en, timezone, ${DATE_COLUMNS}`).eq("is_published", true).limit(20);
  if (error) throw error;
  type CardRow = Pick<Row, "slug" | "title_pt" | "title_en" | "timezone" | "show_guide_dates">;
  return ((data ?? []) as unknown as CardRow[]).map((row) => ({
    slug: row.slug, titlePt: row.title_pt, titleEn: row.title_en, timezone: row.timezone, dates: toDates(row.show_guide_dates),
  }));
}

/** Official MVs and performance videos on the site, to link the songs of a setlist. */
export async function loadSongVideos(db: SupabaseClient): Promise<SongVideo[]> {
  const { data, error } = await db.from("watch_videos")
    .select("title, slug, watch_video_collections!inner(watch_collections!inner(slug, is_active))")
    .eq("status", "published").eq("watch_video_collections.watch_collections.is_active", true)
    .or('title.ilike."*M/V",title.ilike."*PERFORMANCE VIDEO"').limit(300);
  if (error) throw error;
  type VideoRow = { title: string; slug: string; watch_video_collections: { watch_collections: { slug: string } }[] };
  return ((data ?? []) as unknown as VideoRow[]).flatMap((video) => {
    const collection = video.watch_video_collections[0]?.watch_collections.slug;
    return collection ? [{ title: video.title, href: `/watch/${encodeURIComponent(collection)}/${encodeURIComponent(video.slug)}` }] : [];
  });
}

export type WatchLink = { id: string; label: string; url: string; notePt: string | null; noteEn: string | null };

export const WATCH_LINK_COLUMNS = "id, label, url, note_pt, note_en";

export const toWatchLink = (row: { id: string; label: string; url: string; note_pt: string | null; note_en: string | null }): WatchLink => ({
  id: row.id, label: row.label, url: row.url, notePt: row.note_pt, noteEn: row.note_en,
});

export async function loadWatchLinks(db: SupabaseClient, eventId: string): Promise<WatchLink[]> {
  const { data, error } = await db.from("event_watch_links").select(WATCH_LINK_COLUMNS).eq("event_id", eventId).order("sort_order").order("created_at").limit(12);
  if (error) throw error;
  return (data ?? []).map((row) => toWatchLink(row as never));
}
