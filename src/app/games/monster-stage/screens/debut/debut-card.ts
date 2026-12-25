import type { Locale } from "@/lib/i18n/config";

import { getLaunchCopy } from "../../content/launch-copy";
import type { Concept } from "../../debut";
import type { GameState, Rank } from "../../engine";
import { launchOf } from "../../launch";
import { SITE } from "../../mv/film";
import { FILM_LOOK, SET_LIGHT, TAU } from "../../mv/scene/look";
import { compose, dress, loadRaw, stamp } from "../../mv/scene/people";
import { fontsNow, loadFonts } from "../../mv/scene/words";
import { coverFaces, dateText, groupOf, single } from "../../sheets/debut/data";
import { mix, rgba } from "../../stage/scene/palette";
import { clearShelf, seeded, shelve, type Shelf } from "../../stage/scene/sprites";

/**
 * The picture of the debut, drawn in the browser: the seven on the side of their first stage, the grade as a seal, the song,
 * the views, the date and the address of the game. Never the name of who plays, and never the name of the agency.
 */
export const CARD = [1080, 1350] as const;
const [W, H] = CARD;
export type DebutCardInput = { concept: Concept; head: string; title: string; group: string; faces: number[]; grade: Rank; gradeName: string; stats: { name: string; value: string }[]; date: string };

export function debutCardOf(game: GameState, locale: Locale): DebutCardInput | null {
  const launch = launchOf(game), made = single(game, locale), c = getLaunchCopy(locale);
  if (!launch?.grade || !made) return null;
  // A group with no name of its own carries the name of the agency: the picture leaves it out.
  const group = groupOf(game) === game.agencyName ? "" : groupOf(game);
  return { concept: made.concept, head: c.result.title, title: made.sheet.title, group, faces: coverFaces(game), grade: launch.grade, gradeName: c.result.total, date: dateText(launch.day, locale, true),
    stats: [{ name: c.result.views, value: launch.release.views.toLocaleString(locale) }, { name: c.result.chart, value: `${locale === "en" ? "No. " : ""}${launch.release.chart}${locale === "en" ? "" : "º"}` }] };
}

/** The one in front first, then the two beside her, then the four behind: x, y of the face, half of it, turn. */
const SPOTS: [number, number, number, number][] = [[540, 588, 112, 0], [286, 640, 98, -0.03], [800, 640, 98, 0.03], [404, 412, 78, -0.02], [680, 412, 78, 0.02], [146, 448, 78, -0.04], [938, 448, 78, 0.04]];
const picture = (src: string) => new Promise<HTMLImageElement | null>((done) => { const img = new Image(); img.onload = () => done(img); img.onerror = () => done(null); img.src = src; });

export async function drawDebutCard(q: DebutCardInput): Promise<HTMLCanvasElement> {
  const view = document.createElement("canvas"), x = view.getContext("2d")!, p = FILM_LOOK[q.concept], light = SET_LIGHT[q.concept === "rebel" ? "warehouse" : q.concept === "retro" ? "rink" : "laundry"], shelf: Shelf = new Set();
  view.width = W; view.height = H;
  const own = <T,>(make: () => T): T => { const done = shelve(shelf); try { return make(); } finally { done(); } };
  const [place, raws] = await Promise.all([picture("/games/monster-stage/bg/offstage.webp"), Promise.all(q.faces.slice(0, 7).map((face) => loadRaw(face, q.concept, [])))]);
  const display = fontsNow().display; await loadFonts(display); const f = fontsNow();

  // The side of the stage, in the colours of the concept.
  x.imageSmoothingQuality = "high"; x.fillStyle = p.ink; x.fillRect(0, 0, W, H);
  if (place) { const s = 1010 / place.height; x.drawImage(place, W / 2 - place.width * s * 0.72, -10, place.width * s, 1010); }
  x.globalCompositeOperation = "soft-light"; let g = x.createLinearGradient(0, 0, W, 900); g.addColorStop(0, p.shade); g.addColorStop(1, p.leaks[0]); x.globalAlpha = 0.75; x.fillStyle = g; x.fillRect(0, 0, W, 1010); x.globalAlpha = 1;
  x.globalCompositeOperation = "screen"; g = x.createRadialGradient(W / 2, 430, 40, W / 2, 430, 620); g.addColorStop(0, rgba(p.light, 0.62)); g.addColorStop(1, rgba(p.light, 0)); x.fillStyle = g; x.fillRect(0, 0, W, 1010); x.globalCompositeOperation = "source-over";
  g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, rgba(p.ink, 0.9)); g.addColorStop(1, rgba(p.ink, 0)); x.fillStyle = g; x.fillRect(0, 0, W, 260);
  const paper = (n: number, seed: number, clear: boolean) => { const r = seeded(seed); for (let i = 0; i < n; i += 1) { const z = 6 + r() * 11, px = r() * W, py = 150 + r() * 780; if (clear && SPOTS.some(([sx, sy, u]) => Math.hypot(px - sx, py - sy) < u * 1.35)) continue; x.save(); x.translate(px, py); x.rotate(r() * 6); x.globalAlpha = 0.95; x.fillStyle = p.pop[i % p.pop.length]; if (i % 5) x.fillRect(-z / 2, -z, z, z * 2); else { x.beginPath(); x.arc(0, 0, z * 0.6, 0, TAU); x.fill(); } x.restore(); } x.globalAlpha = 1; };
  paper(90, 11, false);
  SPOTS.map((s, i) => ({ s, i })).reverse().forEach(({ s: [px, py, u, rot], i }) => {
    const raw = raws[i]; if (!raw) return;
    const d = own(() => dress(raw, light, p, 1)); compose(d, "normal", i % 3 === 1 ? "happy" : "excited", i > 2 ? 0.86 : 1, false);
    x.save(); x.shadowColor = rgba(p.ink, 0.7); x.shadowBlur = i > 2 ? 14 : 30; stamp(x, d, { x: px, y: py, u, rot, flip: false, sx: 1, sy: 1, sway: 0, tilt: 0, nod: 0, wind: 0, time: 0 }, H, 1); x.restore();
    if (i === 3) { g = x.createLinearGradient(0, 380, 0, 860); g.addColorStop(0, rgba(p.shade, 0)); g.addColorStop(1, rgba(mix(p.shade, p.ink, 0.3), 0.6)); x.fillStyle = g; x.fillRect(0, 380, W, 620); }
  });
  paper(56, 29, true);

  const fit = (text: string, size: number, weight: string, family: string, max: number) => { let n = size; for (; n > 16; n -= 2) { x.font = `${weight} ${n}px ${family}`; if (x.measureText(text).width <= max) break; } return n; };
  const word = (text: string, px: number, py: number, color: string, edge = 0, ink = p.ink) => { if (edge) { x.lineJoin = "round"; x.lineWidth = edge; x.strokeStyle = ink; x.strokeText(text, px, py); } x.fillStyle = color; x.fillText(text, px, py); };
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  // Who it is, over everything.
  if (q.group) { const n = fit(q.group, 112, "400", display, W - 120); word(q.group, W / 2, 62 + n * 0.62, p.pale, 18); }
  // The ticket of the first night.
  const top = 908; x.save(); x.shadowColor = rgba(p.ink, 0.7); x.shadowBlur = 40; x.beginPath(); x.moveTo(40, top + 26); x.arcTo(40, top, 66, top, 26); x.lineTo(W - 66, top); x.arcTo(W - 40, top, W - 40, top + 26, 26); x.lineTo(W - 40, 1112); x.arc(W - 40, 1134, 22, -Math.PI / 2, Math.PI / 2, true); x.lineTo(W - 40, 1264); x.arcTo(W - 40, 1290, W - 66, 1290, 26); x.lineTo(66, 1290); x.arcTo(40, 1290, 40, 1264, 26); x.lineTo(40, 1156); x.arc(40, 1134, 22, Math.PI / 2, -Math.PI / 2, true); x.closePath(); x.fillStyle = "#fffaf0"; x.fill(); x.restore();
  x.lineWidth = 6; x.strokeStyle = "#160c28"; x.stroke();
  x.setLineDash([12, 12]); x.lineWidth = 4; x.strokeStyle = "#b79fce"; x.beginPath(); x.moveTo(74, 1134); x.lineTo(W - 74, 1134); x.stroke(); x.setLineDash([]);
  x.textAlign = "left";
  fit(`${q.head} · ${q.date}`, 34, "800", f.body, 660); word(`${q.head} · ${q.date}`, 84, top + 66, "#8a2560");
  const n = fit(q.title, 92, "400", display, 680); word(q.title, 84, top + 84 + n * 0.9, "#2a1636");
  // The grade is a seal, half out of the ticket.
  x.save(); x.translate(904, top + 86); x.rotate(-0.12); x.beginPath(); x.arc(0, 0, 128, 0, TAU); x.fillStyle = "#e01b74"; x.fill(); x.lineWidth = 7; x.strokeStyle = "#160c28"; x.stroke(); x.beginPath(); x.arc(0, 0, 102, 0, TAU); x.lineWidth = 4; x.strokeStyle = "#ffd3e6"; x.stroke();
  x.textAlign = "center"; x.font = `400 ${q.grade.length > 1 ? 112 : 138}px ${display}`; word(q.grade, 0, q.grade.length > 1 ? 30 : 38, "#ffe27a", 16, "#160c28"); fit(q.gradeName, 24, "800", f.body, 150); word(q.gradeName, 0, 72, "#fff"); x.restore();
  q.stats.forEach((s, i) => { const at = 84 + i * 476; x.textAlign = "left"; x.font = `700 27px ${f.body}`; word(s.name, at, 1184, "#6b4a78"); fit(s.value, 70, "400", display, 430); word(s.value, at, 1252, "#2a1636"); });
  x.textAlign = "center"; x.font = `800 27px ${f.body}`; word(SITE, W / 2, 1330, p.pale, 6);
  clearShelf(shelf);
  return view;
}

/** The file has the name of the song, never of who plays. */
export async function debutCard(game: GameState, locale: Locale): Promise<File | null> {
  const input = debutCardOf(game, locale);
  if (!input) return null;
  const view = await drawDebutCard(input), blob = await new Promise<Blob | null>((done) => { view.toBlob(done, "image/png"); });
  view.width = 0;
  if (!blob) throw new Error("png failed");
  return new File([blob], `monster-stage-debut-${input.title.normalize("NFD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "single"}.png`, { type: "image/png" });
}
