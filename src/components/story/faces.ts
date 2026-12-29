import { loadAnton } from "@/lib/editorial/story-card";

/** Fonts of one card, Anton first. Null when Anton didn't load: the card then uses the renderer's default font for everything. */
export type Faces = { name: string; data: ArrayBuffer; weight: 400; style: "normal" }[] | null;

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;
/** Kana, kanji and the full-width punctuation that comes with them. */
const JAPANESE = /[\u3000-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;

/** Anton has no Korean or Japanese letters, so each gets a heavy font of its own. `raise` (in ems) lifts the lines that start with it: kanji go below the baseline. */
const EXTRA = [
  { name: "Black Han Sans", family: "Black+Han+Sans", letters: HANGUL, raise: 0 },
  { name: "Noto Sans JP", family: "Noto+Sans+JP:wght@900", letters: JAPANESE, raise: 0.06 },
];
type Extra = (typeof EXTRA)[number];

const LIMIT = 24;
const saved = new Map<string, Promise<ArrayBuffer | null>>();

/** Gives a font the line height of Anton, so a line that starts with Korean or Japanese sits at the same height as the others. */
function alignWithAnton(font: ArrayBuffer, raise: number) {
  const view = new DataView(font);
  const offsets: Record<string, number> = {};
  for (let index = 0; index < view.getUint16(4); index++) {
    const entry = 12 + index * 16;
    offsets[String.fromCharCode(...new Uint8Array(font, entry, 4))] = view.getUint32(entry + 8);
  }
  const em = view.getUint16(offsets.head + 18);
  // Ascent, descent and line gap: in "hhea" from byte 4, in "OS/2" from byte 68.
  for (const start of [offsets.hhea + 4, offsets["OS/2"] + 68]) {
    [1.176 - raise, -0.329 - raise, 0].forEach((value, index) => view.setInt16(start + index * 2, Math.round(value * em)));
  }
  return font;
}

async function download({ family, raise }: Extra, letters: string) {
  try {
    const signal = AbortSignal.timeout(4000);
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(letters)}`, { headers: { "User-Agent": "Mozilla/5.0" }, signal });
    const url = css.ok ? (await css.text()).match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1] : null;
    const font = url ? await fetch(url, { signal }) : null;
    return font?.ok ? alignWithAnton(await font.arrayBuffer(), raise) : null;
  } catch {
    return null;
  }
}

/** Font with only the letters asked (a few KB). The last ones used stay in memory; a failure is tried again on the next card. */
function loadLetters(extra: Extra, letters: string) {
  const key = `${extra.name}:${letters}`;
  const font = saved.get(key) ?? download(extra, letters).then((data) => {
    if (!data) saved.delete(key);
    return data;
  });
  // Set again on every use, so the first of the map is always the one unused for longer.
  saved.delete(key);
  saved.set(key, font);
  if (saved.size > LIMIT) saved.delete(saved.keys().next().value!);
  return font;
}

/** Fonts for everything a card may write. Without an extra font, the renderer looks for the letters by itself. */
export async function loadFaces(texts: string[]): Promise<Faces> {
  const characters = [...new Set(texts.join(""))].sort();
  const [anton, ...extra] = await Promise.all([
    loadAnton(),
    ...EXTRA.map((item) => {
      const used = characters.filter((character) => item.letters.test(character)).join("");
      return used ? loadLetters(item, used) : null;
    }),
  ]);
  if (!anton) return null;
  return [{ name: "Anton", data: anton }, ...EXTRA.map(({ name }, index) => ({ name, data: extra[index] }))]
    .flatMap(({ name, data }) => (data ? [{ name, data, weight: 400 as const, style: "normal" as const }] : []));
}
