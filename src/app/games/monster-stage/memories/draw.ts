import { expressionSrc } from "../expressions";
import { frameOf, type Figure, type Who } from "./arrange";
import type { Scene } from "./scenes";

/** Paints a photo (memories/scenes.ts) on a canvas: the same code for the album and for the saved image. */
type Ctx = CanvasRenderingContext2D;
type Pic = HTMLImageElement | null;

const DIR = "/games/monster-stage";
const KEPT = new Map<string, Promise<Pic>>();

function load(src: string, keep = true): Promise<Pic> {
  const had = KEPT.get(src);
  if (had) return had;
  const p = new Promise<Pic>((done) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => done(img);
    img.onerror = () => { KEPT.delete(src); done(null); };
    img.src = src;
  });
  if (keep) KEPT.set(src, p);
  return p;
}

const artOf = (who: Who) => (who.kind === "mentor" ? `${DIR}/cutouts/mentor.webp` : who.kind === "guest" ? `${DIR}/guests/noctyra-lead.webp` : who.kind === "staff" ? `${DIR}/staff/${who.id}-cut.webp` : `${DIR}/${who.outfit ? `outfits/${who.outfit}` : "cutouts"}/f${String(who.face + 1).padStart(2, "0")}.webp`);
const svgSrc = (h: number, w: number, body: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${h}" width="${w}" height="${Math.round((w * h) / 1000)}">${body}</svg>`)}`;

function sheet(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext("2d")!;
  x.imageSmoothingQuality = "high";
  return [c, x];
}

/** A turn for everybody else between two heavy steps. */
const breathe = () => new Promise<void>((done) => { setTimeout(done, 0); });

/** One person in the light of the scene: face, expression, colour of the room, and soft sides where the illustration was cut. */
function person(f: Figure, art: HTMLImageElement, face: Pic, tone: Scene["tone"], k: number): { c: HTMLCanvasElement; dx: number; dy: number } {
  const { w, h, box } = frameOf(f.who), s = (f.half / (box[2] - box[1])) * k;
  const W = w * s, H = h * s, [c, x] = sheet(W, H);
  x.drawImage(art, 0, 0, W, H);
  if (face) x.drawImage(face, 0, 0, W, H);
  x.globalCompositeOperation = "multiply";
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#ffffff"); g.addColorStop(Math.min(0.95, box[2] / h), "#ffffff"); g.addColorStop(1, tone.colour);
  x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalAlpha = tone.a * 0.6; x.fillStyle = tone.colour; x.fillRect(0, 0, W, H);
  x.globalAlpha = 1;
  // The colour above also filled the empty part: back to her outline, with the cut sides rounded off.
  x.globalCompositeOperation = "destination-in";
  x.drawImage(art, 0, 0, W, H);
  const side = x.createLinearGradient(0, 0, W, 0);
  side.addColorStop(0, "transparent"); side.addColorStop(0.045, "#000"); side.addColorStop(0.955, "#000"); side.addColorStop(1, "transparent");
  x.fillStyle = side; x.fillRect(0, 0, W, H);
  return { c, dx: -box[0] * s, dy: -box[1] * s };
}

/** Out of focus: painted small and enlarged, which every browser can do. */
function place(x: Ctx, img: HTMLImageElement, bg: Scene["bg"], w: number, h: number) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * bg.zoom, W = img.naturalWidth * s, H = img.naturalHeight * s;
  const dx = Math.min(0, Math.max(w - W, w / 2 - W * bg.x)), dy = Math.min(0, Math.max(h - H, h / 2 - H * bg.y));
  if (!bg.blur) { x.drawImage(img, dx, dy, W, H); return; }
  const small = Math.max(0.08, Math.min(1, 1 / (1 + bg.blur * (w / 260)))), [c, y] = sheet(w * small, h * small);
  y.drawImage(img, dx * small, dy * small, W * small, H * small);
  x.drawImage(c, 0, 0, w, h);
}

let grain: HTMLCanvasElement | null = null;
function noise() {
  if (grain) return grain;
  const [c, x] = sheet(160, 160), d = x.createImageData(160, 160);
  let s = 7;
  for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = 90 + (s % 120); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  return (grain = c);
}

/**
 * Paints `scene` on `x`, in a box `w` wide at (0, 0). Resolves to false when `gone()` says that nobody is
 * waiting for it any more. Pictures come first, so the photo appears whole.
 */
export async function drawScene(x: Ctx, scene: Scene, w: number, gone: () => boolean = () => false): Promise<boolean> {
  const k = w / 1000, h = scene.h * k, svg = (body?: string) => (body ? load(svgSrc(scene.h, Math.round(w), body), false) : Promise.resolve(null));
  const [bg, back, front, light, ...arts] = await Promise.all([
    load(scene.bg.src), svg(scene.back), svg(scene.front), svg(scene.light),
    ...scene.people.map((f) => load(artOf(f.who))),
    ...scene.people.map((f) => (f.who.kind === "trainee" && f.expression !== "normal" ? load(expressionSrc(f.who.face, f.expression)) : Promise.resolve(null))),
  ]);
  if (gone()) return false;
  await breathe();
  x.save();
  x.beginPath(); x.rect(0, 0, w, h); x.clip();
  x.imageSmoothingQuality = "high";
  x.fillStyle = "#3b2a52"; x.fillRect(0, 0, w, h);
  if (bg) place(x, bg, scene.bg, w, h);
  if (scene.air) { x.globalAlpha = scene.air.a; x.fillStyle = scene.air.colour; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
  if (back) x.drawImage(back, 0, 0, w, h);
  x.restore();
  for (let i = 0; i < scene.people.length; i += 1) {
    const f = scene.people[i], art = arts[i];
    if (!art) continue;
    const { c, dx, dy } = person(f, art, arts[scene.people.length + i], scene.tone, k);
    x.save();
    x.beginPath(); x.rect(0, 0, w, h); x.clip();
    x.translate(f.x * k, f.y * k); x.rotate((f.rot * Math.PI) / 180);
    // Her shadow on whoever is behind, then the line of light that takes her off the background.
    x.shadowColor = "rgba(18,6,36,0.6)"; x.shadowBlur = 34 * k; x.shadowOffsetX = 5 * k; x.shadowOffsetY = 12 * k;
    x.drawImage(c, dx, dy);
    x.shadowColor = scene.tone.rim; x.shadowBlur = 11 * k; x.shadowOffsetX = 0; x.shadowOffsetY = -2 * k;
    x.drawImage(c, dx, dy);
    x.restore();
    if (i % 2) await breathe();
    if (gone()) return false;
  }
  x.save();
  x.beginPath(); x.rect(0, 0, w, h); x.clip();
  if (front) x.drawImage(front, 0, 0, w, h);
  if (light) { x.globalCompositeOperation = "screen"; x.drawImage(light, 0, 0, w, h); }
  for (const f of scene.film) { x.globalCompositeOperation = f.mode; x.globalAlpha = f.a; x.fillStyle = f.colour; x.fillRect(0, 0, w, h); }
  x.globalAlpha = 1; x.globalCompositeOperation = "multiply";
  const v = x.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.42, w / 2, h * 0.5, Math.hypot(w, h) * 0.6);
  v.addColorStop(0, "#ffffff"); v.addColorStop(1, "#8a6a94");
  x.fillStyle = v; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = "overlay"; x.globalAlpha = 0.09;
  x.fillStyle = x.createPattern(noise(), "repeat")!; x.fillRect(0, 0, w, h);
  x.restore();
  return true;
}
