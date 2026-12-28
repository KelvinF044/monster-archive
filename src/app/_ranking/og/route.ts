import type { NextRequest } from "next/server";

import { shareCard, wantsPortuguese } from "@/lib/share-card";

/** Link preview of the rankings. */
export async function GET(request: NextRequest) {
  const pt = wantsPortuguese(request.nextUrl);
  return shareCard({
    eyebrow: "BABYMONSTER",
    title: pt ? "Monte o seu ranking" : "Make your ranking",
    lines: pt ? ["Integrantes e top 5 de músicas,", "com imagem para postar"] : ["Members and top 5 songs,", "with an image to post"],
    big: "1 VS 1",
  });
}
