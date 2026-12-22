import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";

import { isBeta, type BetaLang, type Lang } from "@/lib/i18n/config";
import type { Table } from "@/lib/i18n/translate";
import { createStatelessAuthClient } from "@/lib/supabase/server";
import { LONG_FIELDS } from "@/lib/translations/model";

/** Translations of texts that live in the database, ready to be a second table of the translator. */
export type ContentTexts = {
  lang: BetaLang;
  texts: Table;
  /** English texts whose translation a person already checked: they lose the "Automatic translation" seal. */
  reviewed: string[];
};

const TAG = "content-translations";
const PAGE = 1000;

type Row = { source: string; text: string; field: string; status: string };

const readRows = unstable_cache(async (lang: BetaLang): Promise<Row[]> => {
  const db = createStatelessAuthClient();
  const rows: Row[] = [];
  // The database answers at most 1,000 rows at a time.
  for (let page = 0; page < 10; page += 1) {
    const { data, error } = await db.from("content_translations").select("source, text, field, status").eq("lang", lang).neq("status", "failed")
      .order("created_at", { ascending: false }).order("id").range(page * PAGE, (page + 1) * PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...((data ?? []) as Row[]));
    if ((data ?? []).length < PAGE) break;
  }
  return rows;
}, ["content-translations-v1"], { revalidate: 300, tags: [TAG] });

/** One read per request. Without the table, or with the database away, the texts stay in English. */
const rowsOf = cache(async (lang: BetaLang) => readRows(lang).catch(() => [] as Row[]));

function pack(lang: BetaLang, rows: Row[]): ContentTexts {
  return {
    lang,
    texts: Object.fromEntries(rows.map((row) => [row.source, row.text])),
    reviewed: rows.filter((row) => row.status === "reviewed").map((row) => row.source),
  };
}

/** Everything, for the server (page titles and descriptions). */
export async function allContentTexts(lang: BetaLang): Promise<Table> {
  return pack(lang, await rowsOf(lang)).texts;
}

/** Titles, categories and notes: they appear in lists all over the site, so every page receives them. */
export async function shortContentTexts(lang: Lang): Promise<ContentTexts | null> {
  if (!isBeta(lang)) return null;
  return pack(lang, (await rowsOf(lang)).filter((row) => !LONG_FIELDS.includes(row.field)));
}

/** The long texts (summaries, articles) one page is going to show. */
export async function pageContentTexts(lang: Lang, sources: (string | null | undefined)[]): Promise<ContentTexts | null> {
  if (!isBeta(lang)) return null;
  const wanted = new Set(sources.filter(Boolean));
  return pack(lang, (await rowsOf(lang)).filter((row) => LONG_FIELDS.includes(row.field) && wanted.has(row.source)));
}

/** Makes the pages read the translations again right after a change. */
export function refreshContentTexts() {
  revalidateTag(TAG, { expire: 0 });
}
