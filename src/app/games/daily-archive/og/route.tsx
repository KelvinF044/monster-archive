import { NextRequest } from "next/server";

import { shareCard, wantsPortuguese } from "@/lib/share-card";

import { getArchiveCopy } from "../copy";

/** Link preview of the Daily Archive game: an invitation to play today's round. */
export async function GET(request: NextRequest) {
  const copy = getArchiveCopy(wantsPortuguese(request.nextUrl) ? "pt-BR" : "en");
  return shareCard({ eyebrow: copy.tagline, title: copy.name, lines: [copy.intro], big: "?" });
}
