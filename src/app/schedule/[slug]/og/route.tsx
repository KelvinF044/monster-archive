import { NextRequest, NextResponse } from "next/server";

import { validSlug } from "@/lib/editorial/model";
import { daysUntilEvent } from "@/lib/editorial/agenda-presentation";
import { shareCard, wantsPortuguese } from "@/lib/share-card";
import { createStatelessAuthClient } from "@/lib/supabase/server";

/** Link preview of one published event: name, date, place and the D-day countdown. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!validSlug(slug)) return new NextResponse("Not found", { status: 404 });
  const pt = wantsPortuguese(request.nextUrl);
  const { data } = await createStatelessAuthClient().from("agenda_events")
    .select("title_pt,title_en,location,venue_name,starts_on,timezone,event_status")
    .eq("slug", slug).eq("status", "published").lte("published_at", new Date().toISOString()).maybeSingle();
  if (!data) return new NextResponse("Not found", { status: 404 });

  const days = daysUntilEvent(data, new Date());
  const date = data.starts_on
    ? new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${data.starts_on.slice(0, 10)}T00:00:00Z`))
    : pt ? "Data a confirmar" : "Date to be announced";
  const big = days === null || days < 0 ? undefined : days === 0 ? "D-DAY" : `D-${days}`;
  const title = (pt ? data.title_pt || data.title_en : data.title_en || data.title_pt) ?? "";
  return shareCard({
    eyebrow: pt ? "Agenda BABYMONSTER" : "BABYMONSTER schedule",
    title: title.slice(0, 90),
    lines: [date, [data.venue_name, data.location].filter(Boolean).join(" · ")],
    big,
  });
}
