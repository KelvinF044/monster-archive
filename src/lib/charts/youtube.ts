import "server-only";

import { BABYMONSTER_YOUTUBE_CHANNEL_ID } from "@/lib/automation/view-milestones";
import { PERIOD_DAYS, type Gains } from "@/lib/charts/data";
import { eraAccent } from "@/lib/design/colors";
import { youtubeForecastAllowed } from "@/lib/milestones/youtube";

type Db = {
  from: (table: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type ChartMv = {
  id: string;
  youtubeId: string;
  slug: string;
  title: string;
  eraId: string | null;
  eraName: string | null;
  color: string;
  publishedAt: string | null;
  views: number | null;
  gains: Gains;
};

export type YouTubeCharts = {
  /** When the numbers were read (live from the YouTube API, cached for 1 hour). */
  updatedAt: string | null;
  historySince: string | null;
  channel: { subscribers: number | null; views: number | null; videos: number | null; gains: { subscribers: Gains; views: Gains } } | null;
  mvViews: number | null;
  mvGains: Gains;
  mvs: ChartMv[];
  /** Day of the numbers: today when live, otherwise the last daily snapshot. */
  readOn: string | null;
  /** Whether we may show our own pace and forecast next to YouTube's numbers. */
  forecast: boolean;
};

const LIVE_CACHE_SECONDS = 3600;
const brasiliaDay = (at = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
const shiftDate = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
const toNumber = (value: unknown) => (typeof value === "string" && /^\d+$/.test(value)) || typeof value === "number" ? Number(value) : null;

/** "BABYMONSTER - 'DRIP' M/V" -> "DRIP". */
export function mvTitle(title: string) {
  const quoted = title.match(/['‘’"“”]([^'‘’"“”]+)['‘’"“”]/);
  return (quoted?.[1] ?? title.replace(/^BABYMONSTER\s*[-–]\s*/i, "").replace(/\s*M\/?V.*$/i, "")).trim();
}

async function youtube(path: string, params: Record<string, string>) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return null;
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${new URLSearchParams(params)}`, {
    headers: { "X-Goog-Api-Key": apiKey },
    next: { revalidate: LIVE_CACHE_SECONDS },
    signal: AbortSignal.timeout(8_000),
  }).catch(() => null);
  if (!response?.ok) return null;
  return response.json().catch(() => null) as Promise<{ items?: { id?: string; statistics?: Record<string, string> }[] } | null>;
}

/**
 * MVs of the archive (Watch > Music videos) and the official channel. Current
 * numbers come live from the YouTube API (cached 1 hour), falling back to the
 * last daily snapshot; gains compare with the daily snapshots we keep.
 */
export async function loadYouTubeCharts(db: Db): Promise<YouTubeCharts> {
  const today = brasiliaDay();
  const { data: collection } = await db.from("watch_collections").select("id").eq("slug", "music-videos").maybeSingle();
  const { data: links } = collection ? await db.from("watch_video_collections").select("video_id").eq("collection_id", collection.id) : { data: [] };
  const ids = ((links ?? []) as { video_id: string }[]).map((row) => row.video_id);

  const [videos, eras, videoHistory, channelHistory] = await Promise.all([
    ids.length
      ? db.from("watch_videos").select("id, slug, title, youtube_video_id, era_id, published_at").in("id", ids).eq("status", "published")
      : Promise.resolve({ data: [] }),
    db.from("watch_eras").select("id, name, slug"),
    ids.length
      ? db.from("watch_video_daily_views").select("video_id, snapshot_date, view_count").in("video_id", ids).gte("snapshot_date", shiftDate(today, 400)).order("snapshot_date", { ascending: false }).range(0, 9999)
      : Promise.resolve({ data: [] }),
    db.from("youtube_channel_daily").select("snapshot_date, subscriber_count, view_count, video_count").eq("channel_id", BABYMONSTER_YOUTUBE_CHANNEL_ID).order("snapshot_date", { ascending: false }).limit(400),
  ]);

  const eraById = new Map(((eras.data ?? []) as { id: string; name: string; slug: string }[]).map((era) => [era.id, era]));
  const mvRows = (videos.data ?? []) as { id: string; slug: string; title: string; youtube_video_id: string; era_id: string | null; published_at: string | null }[];

  // Live numbers.
  const live = new Map<string, number>();
  for (let offset = 0; offset < mvRows.length; offset += 50) {
    const batch = mvRows.slice(offset, offset + 50);
    const payload = await youtube("videos", { part: "statistics", id: batch.map((row) => row.youtube_video_id).join(","), maxResults: "50" });
    for (const item of payload?.items ?? []) {
      const views = toNumber(item.statistics?.viewCount);
      if (item.id && views !== null) live.set(item.id, views);
    }
  }
  const channelPayload = await youtube("channels", { part: "statistics", id: BABYMONSTER_YOUTUBE_CHANNEL_ID });
  const liveChannel = channelPayload?.items?.[0]?.statistics;

  // Daily snapshots, newest first.
  const history = new Map<string, { date: string; views: number }[]>();
  for (const row of (videoHistory.data ?? []) as { video_id: string; snapshot_date: string; view_count: number }[]) {
    if (!history.has(row.video_id)) history.set(row.video_id, []);
    history.get(row.video_id)!.push({ date: row.snapshot_date, views: Number(row.view_count) });
  }
  const before = (rows: { date: string; views: number }[] | undefined, days: number) => rows?.find((row) => row.date <= shiftDate(today, days))?.views ?? null;
  const gainsOf = (now: number | null, rows: { date: string; views: number }[] | undefined): Gains => {
    const gain = (days: number) => { const old = before(rows, days); return now !== null && old !== null ? now - old : null; };
    return { day: gain(1), week: gain(PERIOD_DAYS.week), month: gain(PERIOD_DAYS.month), year: gain(PERIOD_DAYS.year) };
  };

  const mvs: ChartMv[] = mvRows.map((row) => {
    const rows = history.get(row.id);
    const views = live.get(row.youtube_video_id) ?? rows?.[0]?.views ?? null;
    const era = row.era_id ? eraById.get(row.era_id) : undefined;
    return {
      id: row.id, youtubeId: row.youtube_video_id, slug: row.slug, title: mvTitle(row.title),
      eraId: row.era_id, eraName: era?.name ?? null, color: eraAccent(era?.slug ?? null),
      publishedAt: row.published_at, views, gains: gainsOf(views, rows),
    };
  }).sort((a, b) => (b.views ?? -1) - (a.views ?? -1));

  const sumGains = (key: keyof Gains) => {
    const values = mvs.map((mv) => mv.gains[key]);
    return values.length && values.every((value) => value !== null) ? values.reduce<number>((sum, value) => sum + (value ?? 0), 0) : null;
  };
  const mvViews = mvs.length && mvs.every((mv) => mv.views !== null) ? mvs.reduce((sum, mv) => sum + (mv.views ?? 0), 0) : null;

  type ChannelRow = { snapshot_date: string; subscriber_count: number | null; view_count: number | null; video_count: number | null };
  const channelRows = (channelHistory.data ?? []) as ChannelRow[];
  const subscribers = toNumber(liveChannel?.subscriberCount) ?? (channelRows[0]?.subscriber_count != null ? Number(channelRows[0].subscriber_count) : null);
  const views = toNumber(liveChannel?.viewCount) ?? (channelRows[0]?.view_count != null ? Number(channelRows[0].view_count) : null);
  const videoCount = toNumber(liveChannel?.videoCount) ?? (channelRows[0]?.video_count ?? null);
  const channelGain = (now: number | null, key: "subscriber_count" | "view_count"): Gains => {
    const gain = (days: number) => {
      const old = channelRows.find((row) => row.snapshot_date <= shiftDate(today, days))?.[key];
      return now !== null && old != null ? now - Number(old) : null;
    };
    return { day: gain(1), week: gain(PERIOD_DAYS.week), month: gain(PERIOD_DAYS.month), year: gain(PERIOD_DAYS.year) };
  };

  const allDates = [...channelRows.map((row) => row.snapshot_date), ...[...history.values()].flatMap((rows) => rows.map((row) => row.date))].sort();
  return {
    updatedAt: live.size || liveChannel ? new Date().toISOString() : null,
    historySince: allDates[0] ?? null,
    channel: subscribers !== null || views !== null ? { subscribers, views, videos: videoCount, gains: { subscribers: channelGain(subscribers, "subscriber_count"), views: channelGain(views, "view_count") } } : null,
    mvViews,
    mvGains: { day: sumGains("day"), week: sumGains("week"), month: sumGains("month"), year: sumGains("year") },
    mvs,
    readOn: live.size ? today : [...history.values()].map((rows) => rows[0].date).sort().at(-1) ?? null,
    forecast: youtubeForecastAllowed(),
  };
}
