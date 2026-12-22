import { NextRequest, NextResponse } from "next/server";

import { validSlug } from "@/lib/editorial/model";
import { shareCard, wantsPortuguese } from "@/lib/share-card";
import { loadGuide } from "@/lib/shows/data";
import { clock, nextDate } from "@/lib/shows/model";
import { createStatelessAuthClient } from "@/lib/supabase/server";
import { plainTranslate } from "@/lib/i18n/translate";

/** Link preview of a show guide: city, dates, place and the countdown. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = validSlug(slug) ? await loadGuide(createStatelessAuthClient(), slug).catch(() => null) : null;
  if (!guide) return new NextResponse("Not found", { status: 404 });
  const pt = wantsPortuguese(request.nextUrl);
  const next = nextDate(guide, new Date());
  const day = new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { day: "numeric", month: "long", timeZone: "UTC" });
  const dates = guide.dates.map((date) => day.format(new Date(`${date.startsOn}T00:00:00Z`))).join(pt ? " e " : " and ");
  return shareCard({
    eyebrow: pt ? "Guia do show" : "Show guide",
    title: pt ? guide.titlePt : guide.titleEn,
    lines: [[dates, guide.showTime ? clock(guide.showTime, plainTranslate(pt)) : ""].filter(Boolean).join(" · "), guide.venueName],
    big: next ? (next.days === 0 ? "D-DAY" : `D-${next.days}`) : undefined,
  });
}
