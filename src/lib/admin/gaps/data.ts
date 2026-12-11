import "server-only";

import type { AdminDatabase } from "@/lib/admin/news/queries";

import {
  eraFromVideos,
  membersMentioned,
  suggestEventArticles,
  suggestEventVideos,
  type MatchArticle,
  type MatchEvent,
  type MatchMember,
  type MatchVideo,
  type VideoSuggestion,
} from "./matching";

export type GapEvent = { id: string; title: string; category: string; startsOn: string | null; endsOn: string | null; eraId: string | null };
export type GapArticle = { id: string; title: string; publishedAt: string | null; eraId: string | null; suggestedMembers: string[] };
export type GapVideo = { id: string; title: string; publishedAt: string | null; suggestedMembers: string[] };
export type GapEventVideo = VideoSuggestion & { videoTitle: string; videoPublishedAt: string | null };
export type GapEventArticle = { eventId: string; articleId: string; articleTitle: string; words: string[] };
export type GapEra = { id: string; name: string };

export type GapsData = {
  today: string;
  members: MatchMember[];
  eras: GapEra[];
  events: Record<string, GapEvent>;
  /** Published events whose date passed and still show "Confirmed". */
  pastConfirmed: string[];
  eventsWithoutMembers: string[];
  eventsWithoutEra: { eventId: string; suggestedEra: string | null }[];
  eventVideos: GapEventVideo[];
  eventArticles: GapEventArticle[];
  articlesWithoutMembers: GapArticle[];
  articlesWithoutEra: GapArticle[];
  videosWithoutMembers: GapVideo[];
};

export type GapCounts = { total: number; pastConfirmed: number; links: number; members: number; eras: number };

const LIMIT = 2000;

function fail(...results: { error: unknown }[]) {
  if (results.some((result) => result.error)) throw new Error("database_error");
}

export async function loadGaps(db: AdminDatabase, now = new Date()): Promise<GapsData> {
  const today = now.toISOString().slice(0, 10);
  const [members, eras, events, articles, videos, eventMembers, eventVideos, eventArticles, articleMembers, videoMembers] = await Promise.all([
    db.from("members").select("id,name,slug").eq("is_active", true).order("display_order"),
    db.from("watch_eras").select("id,name").eq("is_active", true).order("display_order").order("name"),
    db.from("agenda_events").select("id,title_pt,title_en,category,starts_on,ends_on,event_status,era_id").eq("status", "published").order("starts_on").limit(LIMIT),
    db.from("news_articles").select("id,title_pt,title_en,summary_pt,body_pt,era_id,published_at").eq("status", "published").order("published_at", { ascending: false }).limit(LIMIT),
    db.from("watch_videos").select("id,title,published_at,era_id").eq("status", "published").limit(LIMIT),
    db.from("agenda_event_members").select("event_id").limit(LIMIT * 8),
    db.from("agenda_event_videos").select("event_id,video_id").limit(LIMIT * 4),
    db.from("agenda_event_articles").select("event_id,article_id").limit(LIMIT * 4),
    db.from("news_article_members").select("article_id").limit(LIMIT * 8),
    db.from("watch_video_members").select("video_id").limit(LIMIT * 8),
  ]);
  fail(members, eras, events, articles, videos, eventMembers, eventVideos, eventArticles, articleMembers, videoMembers);

  const memberList = (members.data ?? []) as MatchMember[];
  const eventRows = events.data ?? [];
  const eventMap: Record<string, GapEvent> = {};
  const matchEvents: MatchEvent[] = [];
  for (const row of eventRows) {
    const event: GapEvent = {
      id: row.id, title: row.title_pt || row.title_en || "", category: row.category,
      startsOn: row.starts_on, endsOn: row.ends_on, eraId: row.era_id,
    };
    eventMap[event.id] = event;
    matchEvents.push(event);
  }

  const videoMap = new Map<string, MatchVideo>();
  for (const row of videos.data ?? []) videoMap.set(row.id, { id: row.id, title: row.title, publishedAt: row.published_at, eraId: row.era_id });

  const linkedVideos = new Set((eventVideos.data ?? []).map((link) => `${link.event_id}:${link.video_id}`));
  const eventsWithVideos = new Set((eventVideos.data ?? []).map((link) => link.event_id));
  const suggestions = suggestEventVideos(matchEvents.filter((event) => !eventsWithVideos.has(event.id)), [...videoMap.values()], linkedVideos);

  const matchArticles: MatchArticle[] = (articles.data ?? []).map((row) => ({
    id: row.id, title: row.title_pt || row.title_en || "", text: [row.title_pt, row.title_en, row.summary_pt, row.body_pt].filter(Boolean).join("\n"), publishedAt: row.published_at,
  }));
  const articleTitles = new Map(matchArticles.map((article) => [article.id, article.title]));
  const linkedArticles = new Set((eventArticles.data ?? []).map((link) => `${link.event_id}:${link.article_id}`));

  const withMembers = new Set((eventMembers.data ?? []).map((link) => link.event_id));
  const articlesWithMembers = new Set((articleMembers.data ?? []).map((link) => link.article_id));
  const videosWithMembers = new Set((videoMembers.data ?? []).map((link) => link.video_id));
  const eraOf = new Map((articles.data ?? []).map((row) => [row.id, row.era_id as string | null]));

  const toGapArticle = (article: MatchArticle): GapArticle => ({
    id: article.id, title: article.title, publishedAt: article.publishedAt, eraId: eraOf.get(article.id) ?? null,
    suggestedMembers: membersMentioned(article.text, memberList).map((member) => member.id),
  });

  return {
    today,
    members: memberList,
    eras: (eras.data ?? []) as GapEra[],
    events: eventMap,
    pastConfirmed: eventRows.filter((row) => row.event_status === "confirmed" && (row.ends_on ?? row.starts_on) && (row.ends_on ?? row.starts_on) < today).map((row) => row.id),
    eventsWithoutMembers: eventRows.filter((row) => !withMembers.has(row.id)).map((row) => row.id),
    eventsWithoutEra: eventRows.filter((row) => !row.era_id).map((row) => ({
      eventId: row.id,
      suggestedEra: eraFromVideos([
        ...(eventVideos.data ?? []).filter((link) => link.event_id === row.id).map((link) => link.video_id),
        ...suggestions.filter((item) => item.eventId === row.id && item.reason !== "same_day").map((item) => item.videoId),
      ], videoMap),
    })),
    eventVideos: suggestions.map((item) => ({ ...item, videoTitle: videoMap.get(item.videoId)?.title ?? "", videoPublishedAt: videoMap.get(item.videoId)?.publishedAt ?? null })),
    eventArticles: suggestEventArticles(matchEvents, matchArticles, linkedArticles).map((item) => ({ ...item, articleTitle: articleTitles.get(item.articleId) ?? "" })),
    articlesWithoutMembers: matchArticles.filter((article) => !articlesWithMembers.has(article.id)).map(toGapArticle),
    articlesWithoutEra: matchArticles.filter((article) => !eraOf.get(article.id)).map(toGapArticle),
    videosWithoutMembers: [...videoMap.values()].filter((video) => !videosWithMembers.has(video.id))
      .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
      .map((video) => ({ id: video.id, title: video.title, publishedAt: video.publishedAt, suggestedMembers: membersMentioned(video.title, memberList).map((member) => member.id) })),
  };
}

export function gapCounts(data: GapsData): GapCounts {
  const links = new Set(data.eventVideos.map((item) => item.eventId)).size + new Set(data.eventArticles.map((item) => `${item.eventId}:${item.articleId}`)).size;
  const members = data.eventsWithoutMembers.length + data.articlesWithoutMembers.length + data.videosWithoutMembers.length;
  const eras = data.eventsWithoutEra.length + data.articlesWithoutEra.length;
  return { total: data.pastConfirmed.length + links + members + eras, pastConfirmed: data.pastConfirmed.length, links, members, eras };
}
