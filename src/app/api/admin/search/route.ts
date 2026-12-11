import { NextRequest, NextResponse } from "next/server";

import { searchText } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

export type AdminSearchResult = { kind: "video" | "news" | "event"; id: string; title: string; status: string; href: string };

/** Quick search across videos, news and events for the admin command bar. */
export async function GET(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const term = searchText(request.nextUrl.searchParams.get("q"));
  if (!term || term.length < 2) return NextResponse.json({ results: [] });

  const pattern = `%${term}%`;
  const db = admin.supabase;
  const [videos, news, events] = await Promise.all([
    db.from("watch_videos").select("id, title, status").ilike("title", pattern).order("published_at", { ascending: false }).limit(8),
    db.from("news_articles").select("id, title_pt, title_en, status").or(`title_pt.ilike.${pattern},title_en.ilike.${pattern}`).order("updated_at", { ascending: false }).limit(5),
    db.from("agenda_events").select("id, title_pt, title_en, status").or(`title_pt.ilike.${pattern},title_en.ilike.${pattern}`).order("starts_on", { ascending: false }).limit(5),
  ]);
  if (videos.error || news.error || events.error) return NextResponse.json({ error: "database_error" }, { status: 500 });

  const results: AdminSearchResult[] = [
    ...(videos.data ?? []).map((row) => ({ kind: "video" as const, id: row.id, title: row.title, status: row.status, href: `/admin/videos/${row.id}/edit` })),
    ...(news.data ?? []).map((row) => ({ kind: "news" as const, id: row.id, title: row.title_pt || row.title_en, status: row.status, href: `/admin/news?edit=${row.id}` })),
    ...(events.data ?? []).map((row) => ({ kind: "event" as const, id: row.id, title: row.title_pt || row.title_en, status: row.status, href: `/admin/schedule?edit=${row.id}` })),
  ];
  return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } });
}
