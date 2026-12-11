import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import WhatsNewView from "@/components/WhatsNewView";
import { createClient } from "@/lib/supabase/server";
import { getRecentVideos } from "@/lib/watch/recent";

export const metadata: Metadata = {
  title: "What's new",
  description: "The latest videos, news and events added to MONSTER ARCHIVE.",
  alternates: { canonical: "/whats-new" },
};

const WINDOW_DAYS = 30;

export default function WhatsNewPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#08090d]" />}>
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
    getRecentVideos(db, { limit: 60, sinceDays: WINDOW_DAYS }),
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
      .order("published_at", { ascending: false })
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
