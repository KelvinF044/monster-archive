import { NextResponse } from "next/server";

import { createStatelessAuthClient } from "@/lib/supabase/server";

/** Public member photos (slug -> image URL) for small avatars in menus and pickers. */
export async function GET() {
  const { data, error } = await createStatelessAuthClient()
    .from("members")
    .select("slug, image_url")
    .eq("is_active", true);

  if (error) return NextResponse.json({ images: {} }, { status: 200 });

  const images = Object.fromEntries(
    (data ?? [])
      .filter((member) => typeof member.image_url === "string" && /^https:\/\/[\w.-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(member.image_url))
      .map((member) => [member.slug, member.image_url as string]),
  );

  return NextResponse.json({ images }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
