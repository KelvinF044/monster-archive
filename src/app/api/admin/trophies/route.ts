import { NextRequest, NextResponse } from "next/server";

import { readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { TROPHY_COLUMNS, toTrophy } from "@/lib/trophies/data";
import { isTrophyKind } from "@/lib/trophies/designs";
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

/** Validates the trophy form. Returns the database row or null when invalid. */
function readTrophy(input: Record<string, unknown>) {
  const ceremony = optionalText(input.ceremony, 160);
  const plaque = optionalText(input.plaque, 40);
  const category = optionalText(input.category, 200);
  const categoryPt = optionalText(input.categoryPt, 200);
  const work = optionalText(input.work, 200);
  const notesPt = optionalText(input.notesPt, 600);
  const notesEn = optionalText(input.notesEn, 600);
  const sourceUrl = optionalText(input.sourceUrl, 600);
  const date = optionalText(input.date, 10);
  const year = typeof input.year === "number" ? input.year : Number(input.year);
  if (!isTrophyKind(input.kind) || typeof input.design !== "string" || !/^[a-z0-9_]{2,40}$/.test(input.design)) return null;
  if (!ceremony || [plaque, category, categoryPt, work, notesPt, notesEn].includes(undefined)) return null;
  if (!sourceUrl || !/^https:\/\/\S{4,600}$/.test(sourceUrl)) return null;
  if (!Number.isInteger(year) || year < 2023 || year > 2100) return null;
  if (date === undefined || (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))) return null;
  return {
    kind: input.kind, design: input.design, ceremony, plaque, category, category_pt: categoryPt, work, year,
    award_date: date, source_url: sourceUrl, notes_pt: notesPt, notes_en: notesEn,
    is_published: input.published === true,
  };
}

/** Trophy Room curation: add, edit, publish and delete trophies. */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 6000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  if (!input) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;

  switch (input.action) {
    case "save": {
      const row = readTrophy(input);
      if (!row || (input.id !== undefined && input.id !== null && !isUuid(input.id))) return reply({ error: "invalid_request" }, 400);
      const query = isUuid(input.id)
        ? db.from("trophies").update({ ...row, updated_at: new Date().toISOString() }).eq("id", input.id)
        : db.from("trophies").insert(row);
      const { data, error } = await query.select(TROPHY_COLUMNS).single();
      if (data && row.is_published) translateSoon(db, request);
      return error || !data ? reply({ error: "database_error" }, 500) : reply({ ok: true, trophy: toTrophy(data as never) });
    }
    case "publish": {
      if (!isUuid(input.id) || typeof input.published !== "boolean") return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("trophies").update({ is_published: input.published, updated_at: new Date().toISOString() }).eq("id", input.id);
      if (!error && input.published) translateSoon(db, request);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    case "delete": {
      if (!isUuid(input.id)) return reply({ error: "invalid_request" }, 400);
      const { error } = await db.from("trophies").delete().eq("id", input.id);
      return error ? reply({ error: "database_error" }, 500) : reply({ ok: true });
    }
    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
