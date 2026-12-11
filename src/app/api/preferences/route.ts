import { NextResponse } from "next/server";

import { getSessionClaims } from "@/lib/auth/session";
import { MEMBER_ACCENTS } from "@/lib/design/colors";
import { createClient } from "@/lib/supabase/server";

const noStore = { "Cache-Control": "private, no-store" };

/**
 * Account side of the fan's choices: bias (= profile "bias" field) and marathon mode.
 * `bias`/`marathon` are null when the account has nothing saved yet (no profile / no preference row).
 */
export async function GET() {
  const claims = await getSessionClaims();
  if (!claims) return NextResponse.json({ signedIn: false, hasProfile: false, bias: null, marathon: null }, { headers: noStore });
  const db = await createClient();
  const [profile, prefs] = await Promise.all([
    db.from("community_profiles").select("bias_member_id").eq("user_id", claims.sub).maybeSingle(),
    db.from("community_preferences").select("marathon").eq("user_id", claims.sub).maybeSingle(),
  ]);
  const biasId = (profile.data as { bias_member_id: string | null } | null)?.bias_member_id;
  const member = biasId ? await db.from("members").select("slug").eq("id", biasId).maybeSingle() : null;
  const slug = (member?.data as { slug: string } | null)?.slug;
  return NextResponse.json({
    signedIn: true,
    hasProfile: Boolean(profile.data),
    bias: profile.data ? (slug && slug in MEMBER_ACCENTS ? slug : "") : null,
    marathon: prefs.data ? Boolean((prefs.data as { marathon: boolean }).marathon) : null,
  }, { headers: noStore });
}

/** Saves the bias on the profile (only when a profile exists) and/or marathon mode on the account. */
export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    ["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")
  ) return new Response(null, { status: 415 });
  const claims = await getSessionClaims();
  if (!claims) return new Response(null, { status: 401 });

  const payload = await request.json().catch(() => null);
  const bias = payload?.bias;
  const marathon = payload?.marathon;
  if (bias !== undefined && !(bias === "" || (typeof bias === "string" && bias in MEMBER_ACCENTS))) return new Response(null, { status: 400 });
  if (marathon !== undefined && typeof marathon !== "boolean") return new Response(null, { status: 400 });

  const db = await createClient();
  if (typeof bias === "string") {
    let memberId: string | null = null;
    if (bias) {
      const member = await db.from("members").select("id").eq("slug", bias).maybeSingle();
      if (!member.data) return new Response(null, { status: 400 });
      memberId = (member.data as { id: string }).id;
    }
    const result = await db.from("community_profiles").update({ bias_member_id: memberId }).eq("user_id", claims.sub);
    if (result.error) return new Response(null, { status: 503 });
  }
  if (typeof marathon === "boolean") {
    const result = await db.from("community_preferences").upsert({ user_id: claims.sub, marathon, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (result.error) return new Response(null, { status: 503 });
  }
  return new Response(null, { status: 204 });
}
