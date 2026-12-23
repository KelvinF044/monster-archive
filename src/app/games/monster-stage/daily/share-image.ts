/**
 * The image of "Audição do dia" to share: 1080 x 1350, drawn in the browser with the game's own art. It shows how
 * the player did and never who is in the trio: no candidate appears, only Han Seol, the empty lights and the grid.
 */

import type { DailyCopy } from "../content/daily-copy";
import type { DailyExtra } from "./extra-copy";
import { SPOT_LOOK } from "./look";
import { DAILY_SPOTS, DAILY_TRIES, judge, type Guess, type Mark } from "./rules";

export const DAILY_LINK = "https://www.themonsterarchive.com/games/monster-stage/daily";
const W = 1080, H = 1350, ART = "/games/monster-stage";

export type DailyCard = { copy: DailyCopy; extra: DailyExtra; number: number; tries: number | null; streak: number; guesses: Guess[]; answer: Guess };

const picture = (src: string) => new Promise<HTMLImageElement | null>((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src; });
/** The page's own fonts: next/font gives them another name, kept in a CSS variable. */
const family = (variable: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || fallback;

const SIGN: Record<Mark, string> = { right: "M5 12.5l4.5 4.5L19 7.5", near: "M4 8.5h14M14.5 5 18 8.5 14.5 12M20 15.5H6M9.5 12 6 15.5 9.5 19", out: "M6 6l12 12M18 6 6 18" };
const PAPER: Record<Mark, [string, string]> = { right: ["#22b868", "#ffffff"], near: ["#ffc93c", "#3a2600"], out: ["#5a5474", "#e7e3f2"] };

export async function renderDailyCard({ copy: c, extra: x, number, tries, streak, guesses, answer }: DailyCard): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  const title = `${family("--font-anton", "Impact")}, Impact, sans-serif`, body = `${family("--font-geist-sans", "system-ui")}, system-ui, sans-serif`;
  // A canvas does not wait for a font: without this the first image comes out in Arial.
  await Promise.all([document.fonts.load(`100px ${title}`, c.title), document.fonts.load(`700 40px ${body}`, c.title)]).catch(() => {});
  const [hall, mentor] = await Promise.all([picture(`${ART}/bg/hall.webp`), picture(`${ART}/cutouts/mentor.webp`)]);

  /** Writes a line that always fits: the letters get smaller until it does. */
  const line = (text: string, at: number, y: number, max: number, size: number, font: string, colour: string, weight = "", align: CanvasTextAlign = "left") => {
    let s = size;
    do { ctx.font = `${weight} ${s}px ${font}`.trim(); s -= 2; } while (ctx.measureText(text).width > max && s > 20);
    ctx.textAlign = align; ctx.fillStyle = colour; ctx.fillText(text, at, y);
    return ctx.measureText(text).width;
  };

  // The hall, dark enough for the letters.
  ctx.fillStyle = "#12081f"; ctx.fillRect(0, 0, W, H);
  if (hall) { const s = Math.max(W / hall.naturalWidth, H / hall.naturalHeight), w = hall.naturalWidth * s; ctx.drawImage(hall, (W - w) * 0.66, 0, w, hall.naturalHeight * s); }
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, "rgba(16,6,34,0.93)"); shade.addColorStop(0.3, "rgba(24,8,48,0.6)"); shade.addColorStop(0.72, "rgba(20,7,40,0.7)"); shade.addColorStop(1, "rgba(10,4,20,0.97)");
  ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);

  // Three lights over the three columns of the grid.
  const cell = 122, gap = 16, left = 84, top = 498, middle = (i: number) => left + i * (cell + gap) + cell / 2;
  ctx.save(); ctx.globalCompositeOperation = "screen";
  DAILY_SPOTS.forEach((spot, i) => {
    const mx = middle(i), beam = ctx.createLinearGradient(0, 322, 0, 1190);
    beam.addColorStop(0, `${SPOT_LOOK[spot].colour}cc`); beam.addColorStop(0.4, `${SPOT_LOOK[spot].colour}44`); beam.addColorStop(1, `${SPOT_LOOK[spot].colour}00`);
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(mx - 24, 322); ctx.lineTo(mx + 24, 322); ctx.lineTo(mx + 118, 1190); ctx.lineTo(mx - 118, 1190); ctx.fill();
  });
  ctx.restore();
  DAILY_SPOTS.forEach((spot, i) => {
    const mx = middle(i);
    ctx.fillStyle = "#1b1230"; ctx.strokeStyle = "#4b3a72"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx - 24, 278); ctx.lineTo(mx + 24, 278); ctx.lineTo(mx + 36, 322); ctx.lineTo(mx - 36, 322); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = SPOT_LOOK[spot].colour; ctx.beginPath(); ctx.ellipse(mx, 322, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(mx, 322, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
  });

  // Who chose the trio, and nobody else.
  if (mentor) {
    const h = 650, w = (h * mentor.naturalWidth) / mentor.naturalHeight, soft = document.createElement("canvas"), pen = soft.getContext("2d");
    soft.width = Math.ceil(w); soft.height = h;
    if (pen) {
      // The drawing is cut at its left edge: it melts into the hall instead.
      pen.drawImage(mentor, 0, 0, w, h);
      const edge = pen.createLinearGradient(0, 0, w * 0.2, 0);
      edge.addColorStop(0, "rgba(0,0,0,0)"); edge.addColorStop(1, "#000");
      pen.globalCompositeOperation = "destination-in"; pen.fillStyle = edge; pen.fillRect(0, 0, w, h);
      ctx.drawImage(soft, W - w + 44, H - h - 96);
    }
  }
  const floor = ctx.createLinearGradient(0, H - 330, 0, H - 90);
  floor.addColorStop(0, "rgba(12,5,24,0)"); floor.addColorStop(1, "rgba(12,5,24,1)");
  ctx.fillStyle = floor; ctx.fillRect(0, H - 330, W, 330);

  line(x.image.brand.toUpperCase(), 84, 98, 620, 40, body, "#ff8dc4", "800");
  line(c.title, 80, 236, 690, 116, title, "#ffffff");
  // The number on a badge, like the ones the candidates wear.
  ctx.save(); ctx.translate(918, 164); ctx.rotate(0.07);
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(-104, -78, 208, 156, 22); ctx.fill();
  ctx.fillStyle = "#ff2e88"; ctx.beginPath(); ctx.roundRect(-104, -78, 208, 36, [22, 22, 0, 0]); ctx.fill();
  line(c.number(number), 0, 58, 176, 84, title, "#2a1246", "", "center");
  ctx.restore();

  DAILY_SPOTS.forEach((spot, i) => {
    ctx.fillStyle = SPOT_LOOK[spot].colour; ctx.beginPath(); ctx.roundRect(middle(i) - cell / 2, top - 78, cell, 52, 26); ctx.fill();
    line(c.spot[spot], middle(i), top - 41, cell - 20, 32, body, "#190a2c", "800", "center");
  });
  for (let n = 0; n < DAILY_TRIES; n += 1) {
    const marks = guesses[n] ? judge(answer, guesses[n]) : null, y = top + n * (cell + gap);
    DAILY_SPOTS.forEach((_, i) => {
      const at = left + i * (cell + gap);
      ctx.beginPath(); ctx.roundRect(at, y, cell, cell, 26);
      if (!marks) { ctx.fillStyle = "rgba(16,7,32,0.45)"; ctx.fill(); ctx.setLineDash([12, 12]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.stroke(); ctx.setLineDash([]); return; }
      const [paper, ink] = PAPER[marks[i]];
      ctx.fillStyle = paper; ctx.fill();
      ctx.save(); ctx.translate(at + cell / 2 - 42, y + cell / 2 - 42); ctx.scale(3.5, 3.5);
      ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(new Path2D(SIGN[marks[i]])); ctx.restore();
    });
  }

  // How it went.
  const score = line(tries === null ? "X" : String(tries), 560, 500, 200, 210, title, "#fff2a8");
  line(`/${DAILY_TRIES}`, 560 + score + 10, 500, 200, 104, title, "#ffffff");
  line(x.image.tries, 566, 556, 430, 42, body, "#ffffff", "700");
  if (streak > 1) {
    const words = x.image.streak(streak);
    ctx.font = `800 38px ${body}`;
    const wide = Math.min(430, ctx.measureText(words).width + 56);
    ctx.fillStyle = "#ff7a2e"; ctx.beginPath(); ctx.roundRect(560, 584, wide, 64, 32); ctx.fill();
    line(words, 560 + wide / 2, 629, wide - 44, 38, body, "#260b00", "800", "center");
  }
  line(x.image.invite, 84, H - 84, W - 168, 50, body, "#ffffff", "800");
  line(x.image.address, 84, H - 34, W - 168, 34, body, "#ffb3d4", "600");
  return new Promise((resolve, reject) => { canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("png failed"))), "image/png"); });
}
