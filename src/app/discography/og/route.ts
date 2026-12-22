import type { NextRequest } from "next/server";

import { RELEASES, SONGS } from "@/lib/discography/content";
import { isUpcoming, releaseGroup } from "@/lib/discography/format";
import { archiveToday } from "@/lib/on-this-day/model";
import { shareCard, wantsPortuguese } from "@/lib/share-card";

/** Link preview of the discography. */
export async function GET(request: NextRequest) {
  const pt = wantsPortuguese(request.nextUrl);
  const today = archiveToday(new Date());
  const albums = RELEASES.filter((release) => releaseGroup(release) === "albums" && !isUpcoming(release, today)).length;
  return shareCard({
    eyebrow: "BABYMONSTER",
    title: pt ? "Discografia" : "Discography",
    lines: pt ? [`${albums} álbuns e ${SONGS.length} músicas`, "Faixas, versões e quem escreveu"] : [`${albums} albums and ${SONGS.length} songs`, "Tracks, versions and who wrote them"],
  });
}
