import type { Locale } from "@/lib/i18n/config";

import { FACE_BOX } from "../face-box";
import { COVER_LOOK, COVER_SPOTS, coverOrder } from "../stage/SingleCover";
import type { SongStyle } from "../stage/contract";
import type { SongTheme } from "../content/road-copy";

/* The image of the release night: a PNG drawn in the browser, like share-card.ts. Only our own fictional drawings. */

export type SingleCardInput = {
  locale: Locale; genre: SongStyle; theme: SongTheme; title: string; group: string; agency: string; faces: number[];
  grade: string; score: number;
  /** Already written lines: "No. 7 on the weekly chart" and what the night brought. */
  chart: string; gains: string[]; kicker: string; scoreLabel: string; footer: string;
  /** The drawing of the cover (CoverArt), as SVG text. */
  art: string;
};

const W = 1200, H = 630, SIDE = 500, X = 65, Y = 65;
const DISPLAY = () => (getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "Impact") + ", Impact, sans-serif";
const BODY = "system-ui, sans-serif";

const load = (src: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

/** Writes one line that always fits in `max`: the size goes down before anything is cut. Returns the size used. */
function fit(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight: string, family: string, least = 14) {
  let n = size;
  for (;;) {
    ctx.font = `${weight} ${n}px ${family}`;
    if (ctx.measureText(text).width <= max || n <= least) break;
    n -= 1;
  }
  ctx.fillText(text, x, y, max);
  return n;
}

/** The title of the cover in one or two lines, as big as the space allows. */
function titleLines(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, family: string): { lines: string[]; size: number } {
  const words = text.split(" ");
  const options = [[text], ...words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])];
  let best = { lines: [text], size: 0 };
  for (const lines of options) {
    ctx.font = `400 100px ${family}`;
    const n = Math.min(size, Math.floor((max / Math.max(...lines.map((l) => ctx.measureText(l).width))) * 100), lines.length > 1 ? 58 : 80);
    if (n > best.size + (lines.length > best.lines.length ? 6 : 0)) best = { lines, size: n };
  }
  return best;
}

export async function renderSingleCard(input: SingleCardInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  const p = COVER_LOOK[input.genre][input.theme], display = DISPLAY(), order = coverOrder(input.faces), spots = COVER_SPOTS[order.length] ?? [];
  await document.fonts?.ready;
  const art = input.art.replace("<svg", `<svg width="${SIDE}" height="${SIDE}"`), url = URL.createObjectURL(new Blob([art], { type: "image/svg+xml" }));
  const [drawing, ...faces] = await Promise.all([load(url), ...order.map((f) => load(`/games/monster-stage/cutouts/f${String(f + 1).padStart(2, "0")}.webp`))]);
  URL.revokeObjectURL(url);

  // The night, in the colours of the cover.
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, p.ink); bg.addColorStop(1, "#0b0616");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, c] of [[300, 300, 620, p.b], [1080, 80, 520, p.a], [980, 620, 460, p.b]] as const) {
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, `${c}cc`); g.addColorStop(1, `${c}00`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = "rgba(8,3,20,0.45)";
  ctx.fillRect(0, 0, W, H);

  // The record comes out of the cover.
  ctx.fillStyle = "#130b1f";
  ctx.beginPath(); ctx.arc(X + SIDE - 14, Y + SIDE / 2, 212, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.13)"; ctx.lineWidth = 2;
  for (let r = 90; r < 210; r += 12) { ctx.beginPath(); ctx.arc(X + SIDE - 14, Y + SIDE / 2, r, 0, Math.PI * 2); ctx.stroke(); }

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  ctx.fillStyle = p.b;
  ctx.beginPath(); ctx.roundRect(X, Y, SIDE, SIDE, 10); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(X, Y, SIDE, SIDE, 10); ctx.clip();
  if (drawing) ctx.drawImage(drawing, X, Y, SIDE, SIDE);
  // Far faces first, the killing voice in front.
  for (let i = order.length - 1; i >= 0; i -= 1) {
    const img = faces[i], [cx, cy, half] = spots[i], [fx, fy, chin] = FACE_BOX[order[i]] ?? FACE_BOX[0], k = (half / (chin - fy)) * (SIDE / 100);
    if (!img) continue;
    ctx.save();
    ctx.shadowColor = p.pale; ctx.shadowBlur = 7;
    ctx.drawImage(img, X + (cx * SIDE) / 100 - fx * k, Y + (cy * SIDE) / 100 - fy * k, 448 * k, 608 * k);
    ctx.restore();
  }
  const shade = ctx.createLinearGradient(0, Y + SIDE, 0, Y + SIDE * 0.62);
  shade.addColorStop(0, p.ink); shade.addColorStop(0.62, p.ink); shade.addColorStop(1, `${p.ink}00`);
  ctx.fillStyle = shade;
  ctx.fillRect(X, Y + SIDE * 0.62, SIDE, SIDE * 0.38);
  ctx.textAlign = "center";
  const { lines, size } = titleLines(ctx, input.title.toUpperCase(), SIDE - 60, 80, display), low = Y + SIDE - 66;
  lines.forEach((l, i) => {
    const y = low - (lines.length - 1 - i) * size * 0.98;
    ctx.font = `400 ${size}px ${display}`;
    ctx.fillStyle = p.b; ctx.fillText(l, X + SIDE / 2 + 3, y + 3, SIDE - 50);
    ctx.fillStyle = "#fff"; ctx.fillText(l, X + SIDE / 2, y, SIDE - 50);
  });
  ctx.fillStyle = p.pale;
  fit(ctx, [...input.group.toUpperCase()].join("\u200a"), X + SIDE / 2, Y + SIDE - 26, SIDE - 60, 25, "800", BODY);
  ctx.restore();

  // Right side: the night in numbers.
  const L = 815, R = W - 60, room = R - L;
  ctx.textAlign = "left";
  ctx.fillStyle = p.hot === "#ff4a44" ? "#ff9a96" : p.hot;
  fit(ctx, input.kicker.toUpperCase(), L, 104, room, 24, "800", BODY);
  ctx.fillStyle = "#fff";
  fit(ctx, input.group, L, 164, room, 56, "400", display, 22);
  ctx.fillStyle = "#e6dff0";
  fit(ctx, input.agency, L, 198, room, 22, "600", BODY);
  ctx.fillStyle = "#ffe27a";
  ctx.font = `400 170px ${display}`;
  ctx.fillText(input.grade, L - 4, 366);
  const wide = ctx.measureText(input.grade).width;
  ctx.fillStyle = "#fff";
  fit(ctx, String(input.score), L + wide + 22, 318, room - wide - 22, 66, "400", display);
  ctx.fillStyle = "#e6dff0";
  fit(ctx, input.scoreLabel, L + wide + 22, 352, room - wide - 22, 22, "600", BODY);
  ctx.fillStyle = "#fff";
  fit(ctx, input.chart, L, 424, room, 34, "400", display, 18);
  ctx.fillStyle = "#e6dff0";
  input.gains.slice(0, 3).forEach((g, i) => fit(ctx, g, L, 466 + i * 34, room, 24, "600", BODY));
  ctx.textAlign = "right";
  ctx.fillStyle = "#b9aecb";
  fit(ctx, input.footer, R, H - 26, room + 200, 18, "500", BODY);
  ctx.textAlign = "left";
  return new Promise((resolve, reject) => { canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png"); });
}
