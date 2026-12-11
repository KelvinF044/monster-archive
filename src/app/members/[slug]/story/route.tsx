import { NextRequest, NextResponse } from "next/server";

import { members } from "@/data/members";
import { memberAccent } from "@/lib/design/colors";
import { storyImage } from "@/lib/editorial/story-card";

const seoul = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

/** Story image with a member's birthday countdown (Korea date, like the profile page). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = members.find((item) => item.slug === slug);
  if (!member?.birthday) return new NextResponse("Not found", { status: 404 });
  const pt = request.nextUrl.searchParams.get("lang") === "pt";

  const today = seoul.format(new Date());
  const year = Number(today.slice(0, 4));
  let next = `${year}-${member.birthday.slice(5)}`;
  if (next < today) next = `${year + 1}-${member.birthday.slice(5)}`;
  const days = Math.round((Date.parse(next) - Date.parse(today)) / 86_400_000);
  const age = Number(next.slice(0, 4)) - Number(member.birthday.slice(0, 4));
  const date = new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { day: "2-digit", month: "long", timeZone: "UTC" }).format(new Date(`${next}T00:00:00Z`));

  return storyImage({
    eyebrow: pt ? "ANIVERSÁRIO" : "BIRTHDAY",
    big: days === 0 ? "D-DAY" : `D-${days}`,
    title: `${member.name} DAY`,
    lines: [date, pt ? `Completa ${age} anos` : `Turning ${age}`],
    accent: memberAccent(member.slug),
  });
}
