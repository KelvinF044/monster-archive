import { NextRequest, NextResponse } from "next/server";

import { readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { VOTE_COLUMNS, toVoteCampaign } from "@/lib/votes/data";
import { isVotePlatform } from "@/lib/votes/platforms";
import { fromKstInput } from "@/lib/votes/time";
import { translateSoon } from "@/lib/translations/run";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const isUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);

function optionalText(value: unknown, max: number): string | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text) return null;
  return text.length <= max ? text : undefined;
}

const httpsUrl = (value: string | null | undefined) => value === null || (typeof value === "string" && /^https:\/\/\S{4,600}$/.test(value));

/** Validates the vote form (times typed in Korea time). Returns the database row or null when invalid. */
function readVote(input: Record<string, unknown>) {
  const award = optionalText(input.award, 160);
  const category = optionalText(input.category, 200);
  const categoryPt = optionalText(input.categoryPt, 200);
  const stage = optionalText(input.stage, 120);
  const stagePt = optionalText(input.stagePt, 120);
  const voteUrl = optionalText(input.voteUrl, 600);
  const sourceUrl = optionalText(input.sourceUrl, 600);
  const notesPt = optionalText(input.notesPt, 600);
  const notesEn = optionalText(input.notesEn, 600);
  const opensAt = fromKstInput(input.opensAt);
  const closesAt = fromKstInput(input.closesAt);
  const platforms = Array.isArray(input.platforms) ? [...new Set(input.platforms)] : null;
  if (!award || [category, categoryPt, stage, stagePt, notesPt, notesEn].includes(undefined)) return null;
  if (!sourceUrl || !httpsUrl(sourceUrl) || voteUrl === undefined || !httpsUrl(voteUrl)) return null;
  if (!opensAt || !closesAt || closesAt <= opensAt) return null;
  if (!platforms || platforms.length > 11 || !platforms.every(isVotePlatform)) return null;
  return {
    award, category, category_pt: categoryPt, stage, stage_pt: stagePt, platforms, vote_url: voteUrl, source_url: sourceUrl,
    opens_at: opensAt, closes_at: closesAt, daily_reset: input.dailyReset !== false, notes_pt: notesPt, notes_en: notesEn,
    is_published: input.published === true,
  };
}

/** Central de Votações curation: add, edit, publish and delete votes. */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 8000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;

  switch (input.action) {
    case "save": {
      const row = readVote(input);
      if (!row || (input.id !== undefined && input.id !== null && !isUuid(input.id))) return reply({ error: "invalid_request" }, 400);
      const query = isUuid(input.id)
        ? db.from("vote_campaigns").update({ ...row, updated_at: new Date().toISOString() }).eq("id", input.id)
        : db.from("vote_campaigns").insert(row);
      const { data, error } = await query.select(VOTE_COLUMNS).single();
      if (data && row.is_published) translateSoon(db, request);
      return error || !data ? reply({ error: "database_error" }, 500) : reply({ ok: true, vote: toVoteCampaign(data as never) });
    }
    case "publish": {
      if (!isUuid(input.id) || typeof input.published !== "boolean") return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("vote_campaigns").update({ is_published: input.published, updated_at: new Date().toISOString() }).eq("id", input.id);
      if (!error && input.published) translateSoon(db, request);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    case "delete": {
      if (!isUuid(input.id)) return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("vote_campaigns").delete().eq("id", input.id);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
