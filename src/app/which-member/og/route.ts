import type { NextRequest } from "next/server";

import { shareCard, wantsPortuguese } from "@/lib/share-card";

/** Link preview of "Which member are you?". */
export async function GET(request: NextRequest) {
  const pt = wantsPortuguese(request.nextUrl);
  return shareCard({
    eyebrow: "BABYMONSTER",
    title: pt ? "Quem você seria no grupo?" : "Which member are you?",
    lines: pt ? ["Responda e descubra com quem", "você mais se parece"] : ["Answer and find out who", "you are most like"],
    big: "1/7",
  });
}
