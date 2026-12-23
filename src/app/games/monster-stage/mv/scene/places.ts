import type { Concept } from "../../debut.ts";
import type { MvSet } from "../../mv.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { canvas, loadImage, scratch, soften, wipe, type Sprite } from "../../stage/scene/sprites.ts";
import { clamp, FILM_LOOK } from "./look.ts";

/**
 * The eight places. Each picture is cut in depth by code: the far part, the big things at the sides (`near`, polygons that
 * grow and slide more than the rest), and a blurred copy with round lights for the close-ups. What passes in front of the
 * lens (chains, bubbles, clouds, snow) is in front.ts.
 */
type Ctx = CanvasRenderingContext2D;
const PW = 1344, PH = 768;
/** The polygons were measured over a picture of 700 x 400. */
const K = PW / 700;

type Spec = {
  /** Where the lens looks: wide and tall windows, in parts of the picture. */
  wide: [number, number]; tall: [number, number];
  /** Point where the lines of the place meet, and the edge of the floor. */
  far: [number, number]; floor: number;
  near: { at: [number, number][]; /** The edge of the picture where it is held while it grows. */ hold: [number, number] }[];
  /** Lamps of the place, for the light that moves: x, y. */
  lamps: [number, number][];
  /** The floor shines: people are reflected on it (0 to 1). */
  gloss: number;
};
export const PLACES: Record<MvSet, Spec> = {
  arcade: { wide: [0.52, 0.52], tall: [0.62, 0.5], far: [0.67, 0.47], floor: 0.63, lamps: [[455, 45]], gloss: 0.12, near: [
    { at: [[0, 0], [172, 0], [176, 40], [170, 95], [196, 220], [224, 300], [224, 400], [0, 400]], hold: [0, 0.7] }, { at: [[700, 0], [604, 0], [592, 60], [560, 170], [556, 230], [640, 400], [700, 400]], hold: [1, 0.7] }] },
  ballroom: { wide: [0.5, 0.52], tall: [0.36, 0.5], far: [0.62, 0.6], floor: 0.84, lamps: [[325, 60], [70, 170], [200, 170], [320, 180]], gloss: 0.34, near: [
    { at: [[556, 18], [628, 14], [632, 400], [560, 400]], hold: [1, 0.5] }, { at: [[0, 30], [44, 40], [44, 400], [0, 400]], hold: [0, 0.5] }, { at: [[262, 0], [388, 0], [388, 96], [325, 130], [262, 92]], hold: [0.46, 0] }] },
  clouds: { wide: [0.52, 0.52], tall: [0.7, 0.5], far: [0.5, 0.8], floor: 0.84, lamps: [[590, 180], [365, 110]], gloss: 0, near: [
    { at: [[612, 0], [700, 0], [700, 400], [470, 400], [560, 318], [622, 250], [612, 170]], hold: [1, 0.8] }, { at: [[0, 160], [60, 172], [110, 250], [180, 290], [250, 322], [240, 400], [0, 400]], hold: [0, 1] }] },
  laundry: { wide: [0.5, 0.52], tall: [0.5, 0.5], far: [0.52, 0.76], floor: 0.86, lamps: [[170, 100], [520, 100]], gloss: 0.18, near: [
    { at: [[0, 38], [92, 44], [152, 150], [212, 200], [216, 300], [140, 346], [0, 400]], hold: [0, 0.8] }, { at: [[700, 0], [628, 6], [520, 120], [482, 240], [482, 352], [600, 362], [700, 398]], hold: [1, 0.8] }] },
  platform: { wide: [0.5, 0.52], tall: [0.46, 0.5], far: [0.5, 0.46], floor: 0.6, lamps: [[347, 18], [348, 58]], gloss: 0.26, near: [
    { at: [[0, 88], [182, 108], [268, 166], [268, 236], [0, 392]], hold: [0, 0.6] }, { at: [[444, 0], [536, 0], [532, 270], [506, 292], [450, 276]], hold: [0.72, 1] }] },
  rink: { wide: [0.5, 0.54], tall: [0.38, 0.5], far: [0.5, 0.72], floor: 0.81, lamps: [[236, 126]], gloss: 0.24, near: [{ at: [[150, 0], [324, 0], [324, 216], [150, 216]], hold: [0.337, 0] }] },
  rooftop: { wide: [0.5, 0.5], tall: [0.5, 0.5], far: [0.48, 0.5], floor: 0.64, lamps: [[60, 40], [430, 190], [600, 150]], gloss: 0, near: [
    { at: [[0, 0], [206, 0], [216, 100], [262, 130], [258, 252], [0, 264]], hold: [0, 0.6] }, { at: [[430, 186], [560, 130], [700, 130], [700, 238], [600, 252], [440, 222]], hold: [1, 0.6] }] },
  warehouse: { wide: [0.52, 0.52], tall: [0.54, 0.5], far: [0.56, 0.75], floor: 0.79, lamps: [[272, 178]], gloss: 0.3, near: [
    { at: [[534, 0], [700, 0], [700, 332], [540, 332]], hold: [1, 0.8] }, { at: [[0, 0], [84, 0], [132, 60], [226, 108], [226, 312], [100, 332], [0, 342]], hold: [0, 0.8] }] },
};

export type View = {
  /** 1 = the picture covers the window with a small margin. */
  zoom: number;
  /** How far the lens slid from the middle of the place, in widths and heights of the window. */
  x: number; y: number;
  roll: number;
};
export type Scenery = {
  set: MvSet; spec: Spec;
  far: Sprite; near: { img: Sprite; x: number; y: number; w: number; h: number; hold: [number, number] }[];
  soft: Sprite;
  /** Round lights out of focus, taken from the picture itself: x, y (parts of the picture), size, colour. */
  bokeh: { x: number; y: number; r: number; img: Sprite }[];
};

export const setSrc = (set: MvSet | "soundstage" | "billboard") => `/games/monster-stage/mv/${set}.webp`;

/** The picture on the film of the concept: its shadows and its lights lean to two colours. */
export function gradeOver(x: Ctx, w: number, h: number, concept: Concept, amount = 1) {
  const p = FILM_LOOK[concept];
  x.save();
  x.globalAlpha = p.tint * amount; x.globalCompositeOperation = "soft-light";
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p.light); g.addColorStop(0.55, mix(p.light, p.shade, 0.5)); g.addColorStop(1, p.shade);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = "color"; x.globalAlpha = p.tint * 0.3 * amount; x.fillStyle = mix(p.shade, p.light, 0.4); x.fillRect(0, 0, w, h);
  x.restore();
}

/** `size`: 1 for a window, less for a thumb. */
export async function buildPlace(set: MvSet, concept: Concept, size: number, gone: () => boolean): Promise<Scenery | null> {
  const raw = await loadImage(setSrc(set));
  if (!raw || gone()) return null;
  const spec = PLACES[set], w = Math.round(PW * size), h = Math.round(PH * size);
  const [far, x] = canvas(w, h);
  x.imageSmoothingQuality = "high"; x.drawImage(raw, 0, 0, w, h);
  gradeOver(x, w, h, concept);
  const near = spec.near.map(({ at, hold }) => {
    const xs = at.map((p) => p[0] * K * size), ys = at.map((p) => p[1] * K * size), pad = 8 * size;
    const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad), x1 = Math.min(w, Math.max(...xs) + pad), y1 = Math.min(h, Math.max(...ys) + pad);
    const [img, n] = canvas(x1 - x0, y1 - y0);
    // The edge is soft: painted three times, from the outside in.
    n.translate(-x0, -y0); n.lineJoin = "round";
    n.beginPath(); at.forEach(([px, py], i) => { if (i) n.lineTo(px * K * size, py * K * size); else n.moveTo(px * K * size, py * K * size); }); n.closePath();
    n.fillStyle = "#000"; n.strokeStyle = "rgba(0,0,0,0.3)";
    for (const line of [12, 8, 4]) { n.lineWidth = line * size; n.stroke(); }
    n.fill();
    n.globalCompositeOperation = "source-in"; n.drawImage(far, 0, 0);
    return { img, x: x0 / w, y: y0 / h, w: (x1 - x0) / w, h: (y1 - y0) / h, hold };
  });
  const small = soften(far, Math.round(w / 3), Math.round(h / 3), 7), [soft, s] = canvas(small.width, small.height);
  s.drawImage(small, 0, 0); wipe(small);
  // The lights of the picture, found on a very small copy of it.
  const tw = 48, th = 27, [tiny, q] = scratch(tw, th);
  q.drawImage(far, 0, 0, tw, th);
  const d = q.getImageData(0, 0, tw, th).data, found: { x: number; y: number; v: number; c: string }[] = [];
  for (let j = 1; j < th - 1; j++) for (let i = 1; i < tw - 1; i++) {
    const k = (j * tw + i) * 4, r = d[k], g = d[k + 1], b = d[k + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), v = hi * 0.6 + (hi - lo) * 0.5;
    if (j / th > spec.floor || v < 120) continue;
    found.push({ x: (i + 0.5) / tw, y: (j + 0.5) / th, v, c: `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}` });
  }
  wipe(tiny);
  found.sort((a, b) => b.v - a.v);
  const picked: typeof found = [];
  for (const f of found) { if (picked.length >= 22) break; if (picked.every((p) => Math.hypot(p.x - f.x, (p.y - f.y) * 0.57) > 0.055)) picked.push(f); }
  const bokeh = picked.map((p, i) => ({ x: p.x, y: p.y, r: 0.028 + (i % 5) * 0.007, img: disc(mix(p.c, "#ffffff", 0.25), Math.round(96 * size)) }));
  return { set, spec, far, near, soft, bokeh };
}

/** A light out of focus: a flat round with a brighter edge. */
function disc(color: string, size: number): Sprite {
  const [c, x] = canvas(size, size), r = size / 2, g = x.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, rgba(color, 0.34)); g.addColorStop(0.78, rgba(color, 0.42)); g.addColorStop(0.9, rgba(mix(color, "#ffffff", 0.4), 0.62)); g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return c;
}

/** How the picture lies on the window: scale and position of its corner before the roll. Never shows its edge. */
export function frameOf(spec: Spec, v: View, W: number, H: number) {
  const tall = H > W * 1.05, [ax, ay] = tall ? spec.tall : spec.wide, r = Math.abs(v.roll);
  const s = Math.max((W + H * r) / PW, (H + W * r) / PH) * 1.045 * v.zoom, pw = PW * s, ph = PH * s;
  const hw = (W + H * r) / 2, hh = (H + W * r) / 2;
  const cx = clamp(ax * pw + v.x * W, hw, pw - hw), cy = clamp(ay * ph + v.y * H, hh, ph - hh);
  return { s, pw, ph, cx, cy };
}
/** A point of the picture (0..1) on the window, for the lamps. */
export function pointOf(spec: Spec, v: View, W: number, H: number, px: number, py: number): [number, number] {
  const f = frameOf(spec, v, W, H), dx = px * f.pw - f.cx, dy = py * f.ph - f.cy, c = Math.cos(v.roll), s = Math.sin(v.roll);
  return [W / 2 + dx * c - dy * s, H / 2 + dx * s + dy * c];
}

/** Paints the place. `blur` 0..1: how much it is out of focus. `lift`: how much closer the things at the sides are (0 = flat). */
export function drawPlace(x: Ctx, p: Scenery, v: View, W: number, H: number, blur: number, lift: number, pulse: number, time: number) {
  const f = frameOf(p.spec, v, W, H);
  x.save();
  x.translate(W / 2, H / 2); x.rotate(v.roll); x.translate(-f.cx, -f.cy);
  if (blur < 1) {
    x.drawImage(p.far, 0, 0, f.pw, f.ph);
    for (const n of p.near) {
      const g = 1.05 + lift * 0.22, hx = n.hold[0] * f.pw, hy = n.hold[1] * f.ph, side = n.hold[0] < 0.2 ? 1 : n.hold[0] > 0.8 ? -1 : 0;
      // Closer to the lens: they slide more than the rest, but never let the far copy of themselves show.
      const go = clamp(-v.x * W * 0.3, -f.pw * 0.018, f.pw * 0.018) * (side ? 1 : 1.2);
      x.drawImage(n.img, hx + (n.x * f.pw - hx) * g + go, hy + (n.y * f.ph - hy) * g, n.w * f.pw * g, n.h * f.ph * g);
    }
  }
  if (blur > 0) {
    x.globalAlpha = Math.min(1, blur); x.drawImage(p.soft, 0, 0, f.pw, f.ph);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < p.bokeh.length; i++) {
      const b = p.bokeh[i], r = b.r * f.pw * (0.9 + 0.25 * pulse * ((i % 3) / 2)), deep = 1 + (i % 4) * 0.12;
      x.globalAlpha = blur * (0.55 + 0.3 * Math.sin(time * 0.9 + i * 1.7));
      x.drawImage(b.img, b.x * f.pw - v.x * W * (deep - 1) - r, b.y * f.ph - r, r * 2, r * 2);
    }
  }
  x.restore();
}
