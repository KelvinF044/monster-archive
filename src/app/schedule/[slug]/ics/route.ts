import { NextRequest, NextResponse } from "next/server";

import { buildCalendar, calendarLang } from "@/lib/editorial/ics";
import { validSlug } from "@/lib/editorial/model";
import { createStatelessAuthClient } from "@/lib/supabase/server";

const fields = "slug,title_pt,title_en,summary_pt,summary_en,location,venue_name,official_event_url,starts_on,ends_on,starts_at,ends_at,time_kind,event_status";

/** One published event as an .ics file (works with Apple, Google and Outlook calendars). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!validSlug(slug)) return new NextResponse("Not found", { status: 404 });
  const lang = calendarLang(request.nextUrl.searchParams.get("lang"));
  const { data, error } = await createStatelessAuthClient().from("agenda_events").select(fields)
    .eq("slug", slug).eq("status", "published").lte("published_at", new Date().toISOString()).maybeSingle();
  if (error) return new NextResponse("Unavailable", { status: 503 });
  if (!data) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(buildCalendar([data], lang, "MONSTER ARCHIVE"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.ics"`,
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
