import { NextRequest, NextResponse } from "next/server";

import { members } from "@/data/members";
import { MEMBER_ACCENTS } from "@/lib/design/colors";
import { shareCard, wantsPortuguese } from "@/lib/share-card";
import { createStatelessAuthClient } from "@/lib/supabase/server";

/** Link preview of a member profile: photo framed in the member's color, name and hometown. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = members.find((item) => item.slug === slug);
  if (!member) return new NextResponse("Not found", { status: 404 });
  const pt = wantsPortuguese(request.nextUrl);
  const locale = pt ? "pt-BR" : "en";
  const { data } = await createStatelessAuthClient().from("members").select("image_url").eq("slug", slug).eq("is_active", true).maybeSingle();
  const image = data?.image_url && /\.(jpe?g|png)(\?|$)/i.test(data.image_url) ? { url: data.image_url, shape: "portrait" as const } : null;
  return shareCard({
    eyebrow: pt ? "Integrante do BABYMONSTER" : "BABYMONSTER member",
    title: member.name,
    lines: [member.birthName, member.hometown[locale]],
    image,
    accent: MEMBER_ACCENTS[member.slug],
  });
}
