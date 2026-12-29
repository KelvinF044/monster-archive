/* eslint-disable @next/next/no-img-element -- these elements are drawn into a PNG by next/og, never shown in the page. */
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";

import type { Faces } from "./faces";

/** Shared pieces of the 1080x1920 story cards. Everything here is our own drawing: no official logo or lightstick. */

export const INK = "#07060b";
export const PAPER = "#f8f1e3";
export const PINK = "#ff2e88";
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Advance widths of Anton in hundredths of an em, so long names shrink to fit one line.
const ADVANCES: Record<string, number> = {};
for (const [width, characters] of Object.entries({
  23: " !.I,:iÍ·|;l", 26: "jf", 30: "()-=t<>[]/1", 35: "r—’", 40: "FLTEZÉÊz\\", 45: "*Y$Svxy“”\"",
  47: "CJKPUVsÇÜ", 49: "BGRXa023456789?ADOQcekÃÁÀÂÓÕÔ", 50: "HNbdgnopquhÑ", 53: "&#", 71: "wW", 76: "Mm", 90: "@%",
})) for (const character of characters) ADVANCES[character] = Number(width);

const advance = (character: string) => ADVANCES[character] ?? (character.charCodeAt(0) < 0x250 ? 49 : /[\uac00-\ud7af]/.test(character) ? 87 : 100);

/** Width of a text in ems. Hangul has the width of Black Han Sans; kana, kanji and anything else count as one full em. */
export const textWidth = (text: string) => [...text].reduce((sum, character) => sum + advance(character) / 100, 0);

/** Gives `fit(text, width, max)`: the biggest font size, up to `max`, that keeps the text inside `width`. The default font, used for what didn't load, is wider. */
export const fitter = (faces: Faces) => (text: string, width: number, max: number) => {
  const room = !faces ? 0.68 : /[\uac00-\ud7af]/.test(text) && !faces.some((face) => face.name === "Black Han Sans") ? 0.87 : 1;
  return Math.floor(Math.min(max * (faces ? 1 : 0.8), (width * room) / Math.max(textWidth(text), 0.2)));
};

/** Style of the whole card. The renderer fails on `fontFamily: undefined`, so the key is left out without Anton. */
export const typeface = (faces: Faces) => (faces ? { fontFamily: faces.map((face) => face.name).join(", ") } : {});

const KANA_OR_KANJI = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;
const japaneseWords = new Intl.Segmenter("ja", { granularity: "word" });

/** Places where a word may be cut. Japanese has no spaces: its words are cut before the next one, but particles, closing marks and counters stay with what comes before. */
function pieces(word: string): string[] {
  if (!KANA_OR_KANJI.test(word)) return [word];
  const parts: string[] = [];
  for (const { segment } of japaneseWords.segment(word)) {
    const last = parts.at(-1);
    const joined = last !== undefined && (
      /^[\u3041-\u309fー々]+$/.test(segment) || /^[^\p{L}\p{N}「『（〈《【(\[]/u.test(segment) || /[「『（〈《【(\[]$/.test(last)
      || (/[\d０-９]$/.test(last) && /^[年月日時分周回人]/.test(segment)) || (/[年月]$/.test(last) && /^\d/.test(segment))
    );
    if (joined) parts[parts.length - 1] += segment;
    else parts.push(segment);
  }
  return parts;
}

/** Splits a text into the given number of lines, keeping the longest one as short as possible. */
export function splitLines(text: string, count: number): string[] {
  // In a title with Korean or Japanese, a loose dash ends the line instead of starting the next one.
  const words = text.trim().replace(/\s+/g, " ").replace(/ (?=[—–-] )/g, /[\u3040-\ud7af]/.test(text) ? "\u00a0" : " ").split(" ").filter(Boolean);
  const parts = words.flatMap((word) => pieces(word).map((piece, index) => (index ? piece : ` ${piece}`)));
  const join = (start: number, end?: number) => parts.slice(start, end).join("").replaceAll("\u00a0", " ").trim();
  const known = new Map<string, string[]>();
  const split = (start: number, left: number): string[] => {
    const key = `${start}:${left}`;
    const done = known.get(key);
    if (done) return done;
    let best = [join(start)];
    let bestWidth = Infinity;
    for (let end = start + 1; left > 1 && end < parts.length; end++) {
      const lines = [join(start, end), ...split(end, left - 1)];
      const width = Math.max(...lines.map(textWidth));
      if (width < bestWidth) { best = lines; bestWidth = width; }
    }
    known.set(key, best);
    return best;
  };
  return split(0, count);
}

export const svg = (width: number, height: number, body: string, viewBox = `0 0 ${width} ${height}`) =>
  `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">${body}</svg>`).toString("base64")}`;

/** Room above a line whose capitals carry an accent (SÃO, É), in ems. */
export const accentRoom = (text: string) => (/[À-ÖØ-Ý]/.test(text.replace(/Ç/g, "C")) ? 0.17 : 0);

export const HORNS = "M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6ZM15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z";
const HEAD = `<path d="${HORNS}"/><circle cx="10" cy="12.5" r="6"/>`;

/** The horned dot of the site as a little monster with a face. `edge` is the white sticker border. */
export function monsterShape({ fill, face = INK, edge, hat }: { fill: string; face?: string; edge?: string; hat?: string }) {
  return [
    edge ? `<g fill="${edge}" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round">${HEAD}<path d="M5.4 3.4 10 5l4.6-1.6v6H5.4Z"/></g>` : "",
    // The thin stroke closes the hairline between horns and head.
    `<g fill="${fill}" stroke="${fill}" stroke-width=".55" stroke-linejoin="round">${HEAD}</g>`,
    `<g fill="${face}"><circle cx="7.7" cy="12" r="1.05"/><circle cx="12.3" cy="12" r="1.05"/></g>`,
    `<path d="M8.5 14.4c.7 1.2 2.3 1.2 3 0" fill="none" stroke="${face}" stroke-width=".75" stroke-linecap="round"/>`,
    hat ? `<g><path d="M10-1.6 7 6.9c1.9.7 4.1.7 6 0Z" fill="${hat}"/><circle cx="10" cy="-1.6" r="1.1" fill="#fff"/></g>` : "",
  ].join("");
}

export function Monster({ size, ...look }: { size: number } & Parameters<typeof monsterShape>[0]) {
  return <img src={svg(size, size, monsterShape(look), look.hat ? "-2.5 -4 25 25" : "-1.5 -1.5 23 23")} width={size} height={size} alt="" />;
}

/** One line of text that never wraps, centered on the canvas. */
export function Line({ top, size, color, children }: { top: number; size: number; color: string; children: string }) {
  return <div style={{ position: "absolute", left: 0, top, width: WIDTH, display: "flex", justifyContent: "center", fontSize: size, lineHeight: 1, color, whiteSpace: "nowrap" }}>{children}</div>;
}

/** Invitation with the site address, where the Instagram link sticker fits (y 1448 to 1534). */
export function AddressTag({ invitation, background, color, accent }: { invitation: string; background: string; color: string; accent: string }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 1448, width: WIDTH, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", height: 86, padding: "0 36px 0 22px", borderRadius: 43, background, color, fontSize: 42, lineHeight: 1, whiteSpace: "nowrap" }}>
        <Monster size={62} fill={accent} face={background} />
        <div style={{ display: "flex", marginLeft: 12 }}>{invitation}</div>
        <div style={{ display: "flex", marginLeft: 12, color: accent }}>themonsterarchive.com</div>
      </div>
    </div>
  );
}

/** Renders the card as a PNG, cached like the other story cards. */
export function renderStory(card: ReactElement, faces: Faces) {
  return new ImageResponse(card, {
    width: WIDTH,
    height: HEIGHT,
    fonts: faces ?? undefined,
    headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" },
  });
}
