import type { NextRequest } from "next/server";

import { shareCard, wantsPortuguese } from "@/lib/share-card";

/** Link preview of the guide for new fans. */
export async function GET(request: NextRequest) {
  const pt = wantsPortuguese(request.nextUrl);
  return shareCard({
    eyebrow: pt ? "Novo por aqui?" : "New here?",
    title: pt ? "Comece aqui: guia para novos fãs" : "Start here: a guide for new fans",
    lines: pt ? ["As sete integrantes, os vídeos para ver primeiro", "e o glossário dos fãs do BABYMONSTER"] : ["The seven members, the videos to watch first", "and the BABYMONSTER fan glossary"],
  });
}
