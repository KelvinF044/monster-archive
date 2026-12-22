import type { NextRequest } from "next/server";

import { RELEASES, SONGS } from "@/lib/discography/content";
import { shareCard, wantsPortuguese } from "@/lib/share-card";

/** Link preview of the discography. */
export async function GET(request: NextRequest) {
  const pt = wantsPortuguese(request.nextUrl);
  return shareCard({
    eyebrow: "BABYMONSTER",
    title: pt ? "Discografia" : "Discography",
    lines: pt ? [`${RELEASES.length} lançamentos e ${SONGS.length} músicas`, "Faixas, versões e quem escreveu"] : [`${RELEASES.length} releases and ${SONGS.length} songs`, "Tracks, versions and who wrote them"],
  });
}
