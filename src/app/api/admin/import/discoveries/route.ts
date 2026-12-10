import { NextRequest, NextResponse } from "next/server";

import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

/** Marks the playlist videos reported by the daily discovery as reviewed. */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 401 });

  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) {
    return NextResponse.json({ error: "invalid_request" }, { status: 403 });
  }

  const { error } = await admin.supabase.from("watch_import_discoveries")
    .update({ status: "seen" }).eq("status", "new");
  if (error) return NextResponse.json({ error: "database_error" }, { status: 500 });

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
