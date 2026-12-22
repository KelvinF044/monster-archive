import "server-only";

import { createClient } from "@supabase/supabase-js";

import { formatMilestone, videoName } from "@/lib/admin/milestones/format";
import { birthdayProfiles } from "@/lib/editorial/birthdays";
import { getRecentVideos } from "@/lib/watch/recent";
import { loadPassedMilestones } from "@/lib/milestones/youtube";
import { releaseStages } from "@/lib/push/release-stages";
import { sendPush, type PushTarget } from "@/lib/push/send";
import { loadCurrentVotes } from "@/lib/votes/data";
import { voteState } from "@/lib/votes/time";
import type { PushMessage, PushTopic } from "@/lib/push/topics";

type Locale = "pt-BR" | "en";
type Claimed = PushTarget & { locale: string };
type Message = Record<Locale, PushMessage>;

const HOUR = 3_600_000;
const brt = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });

const kst = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });

function kstNow(now: Date) {
  const parts = Object.fromEntries(kst.formatToParts(now).map((part) => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

function brtNow(now: Date) {
  const parts = Object.fromEntries(brt.formatToParts(now).map((part) => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

function anonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase configuration is missing.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

type Db = ReturnType<typeof anonClient>;

/**
 * Claims a notification (once per kind+ref, ever) and sends it to every fan who chose the topic,
 * each in their own language. Returns how many phones received it.
 */
async function deliver(db: Db, key: string, kind: string, ref: string, topic: PushTopic, message: Message) {
  const { data, error } = await db.rpc("push_claim", { p_key: key, p_kind: kind, p_ref: ref, p_topic: topic });
  if (error) throw new Error(`push_claim: ${error.message}`);
  const targets = (data ?? []) as Claimed[];
  if (!targets.length) return 0;
  const results = await Promise.all((["pt-BR", "en"] as const).map((locale) =>
    sendPush(targets.filter((target) => (target.locale === "en" ? "en" : "pt-BR") === locale), message[locale])));
  const merged = {
    ok: results.flatMap((r) => r.ok), gone: results.flatMap((r) => r.gone),
    failed: results.flatMap((r) => r.failed), reasons: results.flatMap((r) => r.reasons),
  };
  await db.rpc("push_report", {
    p_key: key, p_kind: kind, p_ref: ref, p_ok: merged.ok, p_gone: merged.gone, p_failed: merged.failed, p_reasons: merged.reasons,
  });
  return merged.ok.length;
}

const both = (pt: PushMessage, en: PushMessage): Message => ({ "pt-BR": pt, en });

/**
 * New videos: only when the official (YouTube) date is within the last 48 hours, so a video posted a
 * day late still notifies but an old one added to the archive never does. Several at once = one notification.
 */
/** Video cover for the notification: the archive's own cover, else YouTube's large thumbnail. */
function cover(video: { youtube_video_id: string | null; thumbnail_url: string | null }) {
  if (video.thumbnail_url?.startsWith("https://")) return video.thumbnail_url;
  return video.youtube_video_id ? `https://i.ytimg.com/vi/${video.youtube_video_id}/maxresdefault.jpg` : undefined;
}

async function videos(db: Db, key: string) {
  const fresh = (await getRecentVideos(db as never, { limit: 30, sinceDays: 2 })) ?? [];
  if (!fresh.length) return 0;
  const { data: sent } = await db.rpc("push_sent", { p_key: key, p_kind: "video", p_refs: fresh.map((v) => v.id) });
  const pending = fresh.filter((video) => !((sent ?? []) as string[]).includes(video.id));
  if (!pending.length) return 0;
  if (pending.length === 1) {
    const [video] = pending;
    const image = cover(video);
    return deliver(db, key, "video", video.id, "videos", both(
      { title: "Vídeo novo no arquivo 🎬", body: video.title, url: video.href, tag: `video-${video.id}`, image },
      { title: "New video in the archive 🎬", body: video.title, url: video.href, tag: `video-${video.id}`, image },
    ));
  }
  // Group: claim the batch under the first id, then mark the others as sent.
  const titles = pending.slice(0, 3).map((video) => video.title).join(" · ");
  const image = cover(pending[0]);
  const count = await deliver(db, key, "video", pending[0].id, "videos", both(
    { title: `${pending.length} vídeos novos no arquivo 🎬`, body: titles, url: "/whats-new", tag: "videos", image },
    { title: `${pending.length} new videos in the archive 🎬`, body: titles, url: "/whats-new", tag: "videos", image },
  ));
  await db.rpc("push_mark", { p_key: key, p_kind: "video", p_refs: pending.slice(1).map((video) => video.id) });
  return count;
}

/** An official M/V passed 100, 200, 300 million views... Counted once a day; sent in daytime in Brasília. */
async function milestones(db: Db, key: string, now: Date) {
  const { hour } = brtNow(now);
  if (hour < 9 || hour >= 22) return 0;
  let total = 0;
  for (const item of await loadPassedMilestones(db as never, now)) {
    const name = videoName(item.title);
    const image = cover({ youtube_video_id: item.youtubeId, thumbnail_url: item.thumbnail });
    const tag = `milestone-${item.videoId}`;
    total += await deliver(db, key, "milestone", `${item.videoId}-${item.milestone}`, "videos", both(
      { title: `${name} passou de ${formatMilestone(item.milestone, "pt-BR")}! 🎉`, body: "O MV bateu mais um marco de visualizações no YouTube. Que tal ver de novo?", url: item.href, tag, image },
      { title: `${name} passed ${formatMilestone(item.milestone, "en")}! 🎉`, body: "The M/V reached another view milestone on YouTube. How about watching it again?", url: item.href, tag, image },
    ));
  }
  return total;
}

async function news(db: Db, key: string, now: Date) {
  // Only news whose own date is in the last 48 hours (published on the site in that window too).
  const since = new Date(now.getTime() - 48 * HOUR);
  const { data } = await db.from("public_news_feed").select("id, slug, title_pt, title_en, published_at, display_date, cover_image_url")
    .gte("published_at", since.toISOString()).gte("display_date", since.toISOString().slice(0, 10))
    .order("published_at").limit(5);
  let total = 0;
  for (const item of data ?? []) {
    const url = `/news/${encodeURIComponent(item.slug)}`;
    const image = item.cover_image_url?.startsWith("https://") ? item.cover_image_url : undefined;
    total += await deliver(db, key, "news", item.id, "news", both(
      { title: "Notícia nova 📰", body: item.title_pt || item.title_en, url, tag: `news-${item.id}`, image },
      { title: "New story 📰", body: item.title_en || item.title_pt, url, tag: `news-${item.id}`, image },
    ));
  }
  return total;
}

/** Timed events starting in the next 75 minutes (the job runs every 15 minutes). */
async function schedule(db: Db, key: string, now: Date) {
  const { data } = await db.from("agenda_events").select("id, slug, title_pt, title_en, starts_at, event_status")
    .eq("status", "published").eq("time_kind", "timed").neq("category", "release")
    .gt("starts_at", now.toISOString()).lte("starts_at", new Date(now.getTime() + 75 * 60_000).toISOString())
    .order("starts_at").limit(5);
  let total = 0;
  for (const event of data ?? []) {
    if (event.event_status === "cancelled" || event.event_status === "postponed") continue;
    const minutes = Math.max(1, Math.round((new Date(event.starts_at).getTime() - now.getTime()) / 60_000));
    const pt = minutes >= 50 ? "Começa em 1 hora ⏰" : `Começa em ${minutes} min ⏰`;
    const en = minutes >= 50 ? "Starts in 1 hour ⏰" : `Starts in ${minutes} min ⏰`;
    const url = `/schedule/${encodeURIComponent(event.slug)}`;
    total += await deliver(db, key, "event", `${event.id}@${event.starts_at}`, "schedule", both(
      { title: pt, body: event.title_pt || event.title_en, url, tag: `event-${event.id}` },
      { title: en, body: event.title_en || event.title_pt, url, tag: `event-${event.id}` },
    ));
  }
  return total;
}

/** When the day starts in Korea (00:00 KST = 12h in Brasília), on a member's birthday. */
async function birthdays(db: Db, key: string, now: Date) {
  const { date, hour } = kstNow(now);
  if (hour >= 14) return 0; // too late to call it news (14h KST = 2h in Brasília)
  let total = 0;
  for (const member of birthdayProfiles.filter((profile) => profile.monthDay === date.slice(5))) {
    const age = Number(date.slice(0, 4)) - member.birthYear;
    const url = `/members/${member.slug}`;
    total += await deliver(db, key, "birthday", `${member.slug}-${date}`, "birthdays", both(
      { title: `Já é aniversário da ${member.name} na Coreia! 🎂`, body: `Ela completa ${age} anos (idade internacional). Veja o perfil e comemore com a gente.`, url, tag: `birthday-${member.slug}` },
      { title: `It's ${member.name}'s birthday in Korea! 🎂`, body: `She turns ${age} (international age). See her profile and celebrate with us.`, url, tag: `birthday-${member.slug}` },
    ));
  }
  return total;
}

/** At 10h (Brasília): the game always has a round for the day (scheduled or automatic). */
async function daily(db: Db, key: string, now: Date) {
  const { date, hour } = brtNow(now);
  if (hour < 10 || hour >= 22) return 0;
  return deliver(db, key, "daily", date, "daily", both(
    { title: "Arquivo Diário de hoje 🧩", body: "Um novo vídeo misterioso está esperando. Será que você acerta?", url: "/games/daily-archive", tag: "daily" },
    { title: "Today's Daily Archive 🧩", body: "A new mystery video is waiting. Can you guess it?", url: "/games/daily-archive", tag: "daily" },
  ));
}

/**
 * At 20h (Brasília), while at least one award vote with daily votes is open: one reminder for all of them.
 * On a vote's last day the reminder says so.
 */
async function votes(db: Db, key: string, now: Date) {
  const { date, hour } = brtNow(now);
  if (hour < 20 || hour >= 23) return 0;
  const open = (await loadCurrentVotes(db as never, now, 0))
    .filter((vote) => vote.dailyReset && voteState(vote.opensAt, vote.closesAt, now) === "open");
  if (!open.length) return 0;
  const awards = [...new Set(open.map((vote) => vote.award))];
  const lastDay = open.some((vote) => new Date(vote.closesAt).getTime() - now.getTime() < 28 * HOUR);
  const names = awards.slice(0, 2).join(" · ") + (awards.length > 2 ? ` +${awards.length - 2}` : "");
  return deliver(db, key, "votes", date, "votes", both(
    {
      title: lastDay ? "Último dia de votação! 🗳️" : "Já votou hoje? 🗳️",
      body: `${names}: ${lastDay ? "a votação fecha em menos de um dia." : "seus votos de hoje ajudam o BABYMONSTER."} Veja onde votar.`,
      url: "/votes", tag: "votes",
    },
    {
      title: lastDay ? "Last day to vote! 🗳️" : "Voted today? 🗳️",
      body: `${names}: ${lastDay ? "voting closes in less than a day." : "today's votes help BABYMONSTER."} See where to vote.`,
      url: "/votes", tag: "votes",
    },
  ));
}

const timeBrt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
const timeKst = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", hour: "numeric", minute: "2-digit" });

async function releases(db: Db, key: string, now: Date) {
  const { data } = await db.from("agenda_events").select("id, slug, title_pt, title_en, starts_at, event_status")
    .eq("status", "published").eq("time_kind", "timed").eq("category", "release")
    .gt("starts_at", new Date(now.getTime() - 31 * 60_000).toISOString())
    .lte("starts_at", new Date(now.getTime() + 25 * HOUR).toISOString())
    .order("starts_at").limit(5);
  let total = 0;
  for (const event of data ?? []) {
    if (event.event_status === "cancelled" || event.event_status === "postponed") continue;
    const startsAt = new Date(event.starts_at);
    const url = `/schedule/${encodeURIComponent(event.slug)}`;
    for (const stage of releaseStages(startsAt)) {
      const since = now.getTime() - stage.at.getTime();
      if (since < 0 || since > 30 * 60_000) continue;
      const [ptTitle, ptBody] = stage.pt(event.title_pt || event.title_en, timeBrt.format(startsAt));
      const [enTitle, enBody] = stage.en(event.title_en || event.title_pt, timeKst.format(startsAt));
      total += await deliver(db, key, "release", `${event.id}@${event.starts_at}#${stage.id}`, "releases", both(
        { title: ptTitle, body: ptBody, url, tag: `release-${event.id}` },
        { title: enTitle, body: enBody, url, tag: `release-${event.id}` },
      ));
    }
  }
  return total;
}

export async function runPushDispatch(now = new Date()) {
  const key = process.env.PUSH_DISPATCH_KEY;
  if (!key) throw new Error("PUSH_DISPATCH_KEY is not set.");
  const db = anonClient();
  const result: Record<string, number | string> = {};
  for (const [name, job] of Object.entries({ releases, videos, milestones, news, schedule, birthdays, daily, votes })) {
    try {
      result[name] = await job(db, key, now);
    } catch (error) {
      result[name] = error instanceof Error ? `error: ${error.message}` : "error";
    }
  }
  return result;
}
