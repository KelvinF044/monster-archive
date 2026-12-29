/* eslint-disable @next/next/no-img-element -- these elements are drawn into a PNG by next/og, never shown in the page. */
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";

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

/** Width of a text in ems. Characters outside Anton (Hangul, kana) count as one full em. */
export const textWidth = (text: string) => [...text].reduce((sum, character) => sum + (ADVANCES[character] ?? (character.charCodeAt(0) < 0x250 ? 49 : 100)) / 100, 0);

/** Gives `fit(text, width, max)`: the biggest font size, up to `max`, that keeps the text inside `width`. The default font, used when Anton doesn't load, is wider. */
export const fitter = (display: ArrayBuffer | null) => (text: string, width: number, max: number) =>
  Math.floor(Math.min(max * (display ? 1 : 0.8), (width * (display ? 1 : 0.68)) / Math.max(textWidth(text), 0.2)));

/** Style of the whole card. The renderer fails on `fontFamily: undefined`, so the key is left out without Anton. */
export const typeface = (display: ArrayBuffer | null) => (display ? { fontFamily: "Anton" } : {});

/** Splits a text into the given number of lines, keeping the longest one as short as possible. */
export function splitLines(text: string, count: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (count <= 1 || words.length <= 1) return [words.join(" ")];
  let best: string[] = [words.join(" ")];
  let bestWidth = Infinity;
  for (let end = 1; end <= words.length - 1; end++) {
    const lines = [words.slice(0, end).join(" "), ...splitLines(words.slice(end).join(" "), count - 1)];
    const width = Math.max(...lines.map(textWidth));
    if (width < bestWidth) { best = lines; bestWidth = width; }
  }
  return best;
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
export function AddressTag({ pt, background, color, accent }: { pt: boolean; background: string; color: string; accent: string }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 1448, width: WIDTH, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", height: 86, padding: "0 36px 0 22px", borderRadius: 43, background, color, fontSize: 42, lineHeight: 1, whiteSpace: "nowrap" }}>
        <Monster size={62} fill={accent} face={background} />
        <div style={{ display: "flex", marginLeft: 12 }}>{pt ? "Faça o seu:" : "Make yours:"}</div>
        <div style={{ display: "flex", marginLeft: 12, color: accent }}>themonsterarchive.com</div>
      </div>
    </div>
  );
}

/** Renders the card as a PNG, cached like the other story cards. */
export function renderStory(card: ReactElement, display: ArrayBuffer | null) {
  return new ImageResponse(card, {
    width: WIDTH,
    height: HEIGHT,
    fonts: display ? [{ name: "Anton", data: display, weight: 400, style: "normal" }] : undefined,
    headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" },
  });
}
