import { NextRequest, NextResponse } from "next/server";

import { birthdayStory } from "@/components/story/birthday-story";
import { dayAndMonth, storyLang } from "@/components/story/texts";
import { members } from "@/data/members";
import { memberAccent } from "@/lib/design/colors";
import { createStatelessAuthClient } from "@/lib/supabase/server";

const seoul = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

/** Story image with a member's birthday countdown (Korea date, like the profile page). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = members.find((item) => item.slug === slug);
  if (!member?.birthday) return new NextResponse("Not found", { status: 404 });
  const lang = storyLang(request.nextUrl.searchParams.get("lang"));

  const today = seoul.format(new Date());
  const year = Number(today.slice(0, 4));
  let next = `${year}-${member.birthday.slice(5)}`;
  if (next < today) next = `${year + 1}-${member.birthday.slice(5)}`;
  const { data } = await createStatelessAuthClient().from("members").select("image_url").eq("slug", slug).eq("is_active", true).maybeSingle();

  return birthdayStory({
    lang,
    name: member.name,
    accent: memberAccent(member.slug),
    days: Math.round((Date.parse(next) - Date.parse(today)) / 86_400_000),
    date: dayAndMonth(next, lang),
    image: data?.image_url,
  });
}
