import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import { PageSkeleton } from "@/components/Skeletons";
import WhatsNewView from "@/components/WhatsNewView";
import { createClient } from "@/lib/supabase/server";
import { getRecentVideos } from "@/lib/watch/recent";
import { getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return pageMetadata({
    title: t("Novidades", "What's new"),
    description: t("Os vídeos, as notícias e os eventos mais novos do BABYMONSTER no MONSTER ARCHIVE.", "The latest BABYMONSTER videos, news and schedule updates in MONSTER ARCHIVE."),
    path: "/whats-new",
  });
}

const WINDOW_DAYS = 30;

export default function WhatsNewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WhatsNewContent />
    </Suspense>
  );
}

async function WhatsNewContent() {
  await connection();
  const db = await createClient();
  const now = new Date();
  const since = new Date(now.getTime() - WINDOW_DAYS * 86_400_000);

  const [videos, news, events] = await Promise.all([
    // Videos: the newest by official date, whatever their import date.
    getRecentVideos(db, { limit: 24 }),
    db.from("public_news_feed")
      .select("slug, title_pt, title_en, display_date, cover_image_url")
      .gte("display_date", since.toISOString().slice(0, 10))
      .order("display_date", { ascending: false })
      .limit(12),
    db.from("agenda_events")
      .select("slug, title_pt, title_en, starts_on, published_at")
      .eq("status", "published")
      .gte("published_at", since.toISOString())
      .lte("published_at", now.toISOString())
      // Skip past events imported now: only upcoming or very recent ones count as news.
      .gte("starts_on", since.toISOString().slice(0, 10))
      .order("starts_on", { ascending: true })
      .limit(12),
  ]);

  return (
    <WhatsNewView
      days={WINDOW_DAYS}
      videos={videos}
      news={news.error ? null : (news.data ?? []).map((item) => ({ href: `/news/${encodeURIComponent(item.slug)}`, title_pt: item.title_pt, title_en: item.title_en, date: item.display_date, image: item.cover_image_url }))}
      events={events.error ? null : (events.data ?? []).map((item) => ({ href: `/schedule/${encodeURIComponent(item.slug)}`, title_pt: item.title_pt, title_en: item.title_en, date: item.starts_on, image: null }))}
    />
  );
}
