import { NextRequest, NextResponse } from "next/server";

import { buildCalendar, calendarLang } from "@/lib/editorial/ics";
import { createStatelessAuthClient } from "@/lib/supabase/server";

const fields = "slug,title_pt,title_en,summary_pt,summary_en,location,venue_name,official_event_url,starts_on,ends_on,starts_at,ends_at,time_kind,event_status";

/**
 * Subscribable calendar with the published schedule (recent and upcoming).
 * Calendar apps re-read it periodically, so new events appear on their own.
 */
export async function GET(request: NextRequest) {
  const lang = calendarLang(request.nextUrl.searchParams.get("lang"));
  const now = new Date();
  const since = new Date(now.getTime() - 60 * 86_400_000).toISOString().slice(0, 10);
  const { data, error } = await createStatelessAuthClient().from("agenda_events").select(fields)
    .eq("status", "published").lte("published_at", now.toISOString())
    .or(`starts_on.gte.${since},ends_on.gte.${since}`)
    .order("starts_on").limit(500);
  if (error) return new NextResponse("Unavailable", { status: 503 });

  const name = lang === "pt" ? "BABYMONSTER · Agenda (MONSTER ARCHIVE)" : "BABYMONSTER · Schedule (MONSTER ARCHIVE)";
  return new NextResponse(buildCalendar(data ?? [], lang, name), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="babymonster-${lang}.ics"`,
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=21600",
    },
  });
}
