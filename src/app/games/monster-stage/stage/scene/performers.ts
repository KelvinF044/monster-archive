import { faceOf, portraitSrc } from "../../portrait";
import type { Judgement, Performer, SectionId, SongStyle } from "../contract.ts";
import { duotone } from "./led.ts";
import { MICS } from "./marks.ts";
import { mix, type Palette } from "./palette.ts";
import { canvas, loadImage, scratch, seeded, shelve, soften, wipe, type Shelf, type Sprite } from "./sprites.ts";

/**
 * The performers. Each one is a waist-up illustration, lit again with the colours of the stage and bent
 * strip by strip every frame: the hips lead, the head follows, the shoulders lean. All of it is driven
 * by the song position in beats, so they are always on the beat.
 */
type Ctx = CanvasRenderingContext2D;

/** Face of each illustration (448x608): centre x, centre y, chin. Same numbers as scripts/monster-stage-cutouts.py. */
const FACES: [number, number, number][] = [
  [222, 215, 322], [232, 210, 320], [224, 185, 270], [221, 200, 292], [225, 182, 255], [222, 292, 430], [199, 227, 340], [216, 372, 475], [225, 215, 332],
  [212, 215, 308], [224, 215, 312], [216, 240, 370], [225, 282, 397], [224, 257, 338], [229, 202, 285], [221, 212, 315], [215, 190, 282], [227, 235, 325],
  [234, 195, 298], [236, 225, 365], [220, 242, 385], [220, 222, 340], [209, 242, 380], [221, 232, 305], [205, 220, 325], [224, 190, 268], [214, 250, 385],
  [216, 190, 305], [232, 237, 335], [217, 212, 300], [229, 262, 352], [221, 262, 380], [196, 213, 300],
];
const IW = 448, IH = 608;
const STRIPS = 22;

export type Actor = {
  ready: boolean;
  /** Face position in the picture, 0..1. */
  fx: number; fy: number; chin: number;
  /** Evens out the framing of the illustrations: small or low faces come a little closer. */
  fit: number;
  /** Personality: how big, how early, which side she likes. */
  size: number; lead: number; side: number; tempo: number;
  /** Places on the clothes that sparkle under the lights: x, y in 0..1. */
  sequins: number[];
  body: Sprite | null; rims: Sprite[]; live: Sprite | null; lit: Sprite; litCtx: Ctx;
  /** Reaction to hits: height of the jump and its speed, stumble, and light. */
  hop: number; hopV: number; wob: number; wobV: number; flash: number; low: number;
  /** Smoothed place in the formation. */
  px: number; py: number; ps: number; spot: number; dim: number;
  lagX: number; prevX: number;
  /** Pose of this frame (screen, CSS px). */
  x: number; y: number; s: number; rot: number; sx: number; sy: number; sway: number; tilt: number; nod: number; lag: number;
  energy: number;
  /** Seven on stage: where she is in the last pose (-1 left, 1 right); how many slices her picture is drawn in; the floor under a raised body, in parts of `ph`. */
  mid?: number; strips?: number; under?: number;
};

export function createActor(p: Performer, i: number, height: number): Actor {
  const face = FACES[faceOf(p.look)] ?? [224, 220, 320];
  const h = Math.min(IH, Math.max(200, Math.round(height)));
  const [lit, litCtx] = canvas((h * IW) / IH, h);
  const seed = (faceOf(p.look) * 37 + i * 11) % 17 / 17;
  return {
    ready: false, fx: face[0] / IW, fy: face[1] / IH, chin: face[2] / IH,
    fit: Math.min(1.2, Math.max(0.92, Math.sqrt((0.64 / (1 - face[1] / IH)) * (112 / (face[2] - face[1]))))),
    size: 0.85 + seed * 0.3, lead: (seed - 0.5) * 0.14, side: i % 2 ? -1 : 1, tempo: seed > 0.72 ? 0.5 : 1,
    sequins: [], body: null, rims: [], live: null, lit, litCtx,
    hop: 0, hopV: 0, wob: 0, wobV: 0, flash: 0, low: 0, px: NaN, py: 0, ps: 1, spot: 0, dim: 0, lagX: 0, prevX: 0,
    x: 0, y: 0, s: 1, rot: 0, sx: 1, sy: 1, sway: 0, tilt: 0, nod: 0, lag: 0,
    energy: 0.62 + 0.38 * Math.min(1, Math.max(0, p.energy / 70)),
  };
}

/**
 * Some shoulders are cut straight by the edge of the picture. On stage there is no frame, so that side is
 * rounded off softly, from the first cut row down.
 */
function roundSides(img: HTMLImageElement): Sprite {
  const [c, x] = scratch(IW, IH);
  x.drawImage(img, 0, 0, IW, IH);
  const d = x.getImageData(0, 0, IW, IH), px = d.data;
  for (const side of [0, 1]) {
    let first = -1;
    for (let y = 0; y < IH; y++) if (px[(y * IW + (side ? IW - 2 : 1)) * 4 + 3] > 120) { first = y; break; }
    if (first < 0) continue;
    for (let y = first; y < IH; y++) {
      const t = Math.min(1, (y - first) / 90), edge = 7 * t, wide = 5 + 26 * t;
      for (let i = 0; i < edge + wide; i++) {
        const k = (y * IW + (side ? IW - 1 - i : i)) * 4 + 3, v = Math.min(1, Math.max(0, (i - edge) / wide));
        px[k] *= v * v * (3 - 2 * v);
      }
    }
  }
  x.putImageData(d, 0, 0);
  return c;
}

/** They are on stage now: a thin headset microphone, drawn in the same ink line. */
function headset(img: Sprite, mic: [number, number, number, number] | undefined) {
  if (!mic) return;
  const [ex, ey, mx, my] = mic, x = img.getContext("2d")!;
  const line = () => { x.beginPath(); x.moveTo(ex, ey); x.quadraticCurveTo((ex + mx) / 2 + (ex - mx) * 0.12, (ey + my) / 2 + 13, mx, my); x.stroke(); };
  x.lineCap = "round";
  x.strokeStyle = "#0d0914"; x.lineWidth = 4.4; line();
  x.strokeStyle = "#5b5270"; x.lineWidth = 1.3; line();
  x.save(); x.translate(mx, my); x.rotate(Math.atan2(my - ey, mx - ex));
  x.fillStyle = "#0d0914"; x.beginPath(); x.ellipse(0, 0, 8, 5.6, 0, 0, Math.PI * 2); x.fill();
  x.restore();
  x.fillStyle = "rgba(255,255,255,0.4)"; x.beginPath(); x.ellipse(mx - 1.6, my - 2, 2.4, 1.3, -0.4, 0, Math.PI * 2); x.fill();
}

/** Seven solid points of the clothes, spread out, for the glitter. */
function sparkles(img: Sprite, chin: number) {
  const d = img.getContext("2d")!.getImageData(0, 0, IW, IH).data, out: number[] = [], r = seeded(Math.round(chin * 1000));
  for (let tries = 0; tries < 120 && out.length < 14; tries++) {
    const u = 0.12 + r() * 0.76, v = Math.min(0.93, chin + 0.13) + r() * Math.max(0, 0.82 - chin - 0.13);
    if (d[(Math.floor(v * IH) * IW + Math.floor(u * IW)) * 4 + 3] < 250) continue;
    let near = false;
    for (let i = 0; i < out.length; i += 2) if (Math.hypot(out[i] - u, (out[i + 1] - v) * 1.36) < 0.12) near = true;
    if (!near) out.push(u, v);
  }
  return out;
}

const breathe = () => new Promise<void>((done) => { setTimeout(done, 0); });

/**
 * Loads the illustration and paints its stage version: darker towards the floor, plus one edge light per
 * side. It takes a break after each picture, so the page never stops while it works.
 */
export async function dressActor(a: Actor, p: Performer, pal: Palette, needLive: boolean, mine: Shelf, gone: () => boolean, few = false) {
  // Fase 2: in the clothes of the concept; the old ones if that picture does not come.
  const raw = (pal.concept && (await loadImage(portraitSrc(p.look, true, pal.concept)))) || (await loadImage(portraitSrc(p.look, true)));
  if (!raw || gone()) return;
  /** The finished picture goes to the graphics card; everything before it was scratch paper. */
  const keep = (from: Sprite) => {
    const done = shelve(mine), [c, x] = canvas(from.width, from.height);
    done();
    x.drawImage(from, 0, 0);
    wipe(from);
    return c;
  };
  const img = roundSides(raw);
  headset(img, MICS[faceOf(p.look)]);
  a.sequins = sparkles(img, a.chin);
  const w = a.lit.width, h = a.lit.height;
  const [body, b] = scratch(w, h);
  b.imageSmoothingQuality = "high";
  b.drawImage(img, 0, 0, w, h);
  b.globalCompositeOperation = "multiply";
  // Stage light falls from above and the front: face clear, clothes taking the colour of the room.
  const g = b.createLinearGradient(0, 0, 0, h);
  const chin = a.chin;
  g.addColorStop(0, mix("#ffffff", pal.haze[0], 0.26));
  g.addColorStop(Math.max(0.05, a.fy - 0.12), mix("#ffffff", pal.haze[0], 0.06));
  g.addColorStop(Math.min(0.85, chin + 0.02), mix("#ffffff", pal.haze[0], 0.14));
  g.addColorStop(Math.min(0.92, chin + 0.16), mix("#d9d2ee", pal.haze[0], 0.4));
  g.addColorStop(1, mix(pal.ambient, pal.haze[0], 0.3));
  b.fillStyle = g; b.fillRect(0, 0, w, h);
  b.globalCompositeOperation = "destination-in";
  b.drawImage(img, 0, 0, w, h);
  a.body = keep(body);

  const unit = h / IH;
  const rim = (dx: number, dy: number, color: string) => {
    const [c, x] = scratch(w, h);
    // Three widths of edge, from a thin bright line to a soft wash on the hair and shoulders.
    for (const [k, alpha] of [[3, 0.72], [7, 0.42], [15, 0.26]] as const) {
      const [e, y] = scratch(w, h);
      y.drawImage(img, 0, 0, w, h);
      y.globalCompositeOperation = "destination-out";
      y.drawImage(img, dx * k * unit, dy * k * unit, w, h);
      x.globalAlpha = alpha; x.drawImage(e, 0, 0);
      wipe(e);
    }
    // Smooth it (thin hair would glitter) and keep it inside the figure.
    const smooth = soften(c, w, h, 1.7);
    x.globalCompositeOperation = "copy"; x.globalAlpha = 1; x.drawImage(smooth, 0, 0);
    wipe(smooth);
    x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0, w, h);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = mix(color, "#ffffff", 0.18); x.fillRect(0, 0, w, h);
    // The edge light dies towards the floor.
    x.globalCompositeOperation = "destination-out";
    const f = x.createLinearGradient(0, h * 0.72, 0, h); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,0.8)");
    x.fillStyle = f; x.fillRect(0, 0, w, h);
    return keep(c);
  };
  const rims: Sprite[] = [];
  for (const [i, dx] of (few ? [1, -1] : [1, -1, 1, -1]).entries()) {
    await breathe();
    if (gone()) { wipe(img); return; }
    rims.push(rim(dx, 0.42, pal.rims[i]));
  }
  a.rims = rims;
  if (needLive) a.live = keep(duotone(img, Math.round(w * 0.6), Math.round(h * 0.6), pal));
  wipe(img);
  a.ready = true;
}

/** Repaints the lit picture (one performer per frame is enough: light changes slowly). */
export function lightActor(a: Actor, left: number, right: number, swap: number, dark: number, pal: Palette) {
  const x = a.litCtx, { width: w, height: h } = a.lit;
  if (!a.body) return;
  x.globalCompositeOperation = "copy"; x.globalAlpha = 1;
  x.drawImage(a.body, 0, 0);
  x.globalCompositeOperation = "source-atop";
  if (dark > 0.01) { x.globalAlpha = Math.min(0.94, dark); x.fillStyle = pal.night; x.fillRect(0, 0, w, h); }
  x.globalCompositeOperation = "lighter";
  // With seven there is only one pair of edge lights: half of the pictures to keep.
  if (!a.rims[2]) swap = 0;
  if (swap < 0.99) {
    x.globalAlpha = Math.min(1, left * (1 - swap)); x.drawImage(a.rims[0], 0, 0);
    x.globalAlpha = Math.min(1, right * (1 - swap)); x.drawImage(a.rims[1], 0, 0);
  }
  if (swap > 0.01) {
    x.globalAlpha = Math.min(1, left * swap); x.drawImage(a.rims[2], 0, 0);
    x.globalAlpha = Math.min(1, right * swap); x.drawImage(a.rims[3], 0, 0);
  }
  x.globalAlpha = 1;
}

export function react(a: Actor, j: Judgement, calm: boolean) {
  if (j === "miss") { a.low = 1; if (!calm) a.wobV += (a.side || 1) * 2.4; return; }
  a.flash = j === "perfect" ? 1 : Math.max(a.flash, 0.55);
  if (!calm && a.hop > -0.03) a.hopV -= j === "perfect" ? 0.62 : 0.3;
}

const soft = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** Dance of this frame. `b` is the song position in beats; `amp` how much they move (section and hype). */
export function poseActor(a: Actor, i: number, n: number, b: number, dt: number, style: SongStyle, section: SectionId, amp: number, ph: number, end: number, good: boolean, calm: boolean, t: number) {
  // Springs for hits and misses.
  a.hopV += (-a.hop * 190 - a.hopV * 13) * dt; a.hop += a.hopV * dt;
  a.wobV += (-a.wob * 120 - a.wobV * 9) * dt; a.wob += a.wobV * dt;
  a.flash = Math.max(0, a.flash - dt * 2.6); a.low = Math.max(0, a.low - dt * 1.5);
  if (calm) {
    a.x = a.px; a.y = a.py; a.s = a.ps * a.fit; a.rot = 0; a.sx = 1; a.sy = 1 + 0.004 * Math.sin(t * 1.4 + i); a.sway = 0; a.tilt = 0; a.nod = 0; a.lag = 0;
    return;
  }
  const unison = section === "chorus" || section === "killing";
  const mirror = unison && n === 3 && i === 2 ? -1 : unison ? 1 : a.side;
  const q = b + (unison ? (i - 1) * 0.02 : a.lead);
  const k = amp * a.energy * (unison ? 1 : a.size);
  const frac = q - Math.floor(q);
  let dx = 0, dy = 0, rot = 0, squash = 0, tilt = 0, nod = 0, sway = 0;
  if (style === "ballad") {
    const w = q * Math.PI * 0.5, slow = Math.sin(w + i * (unison ? 0 : 0.9));
    dx = slow * 0.03 * k * mirror; rot = slow * 0.022 * k * mirror; sway = Math.sin(w - 0.5) * 0.05 * k * mirror;
    tilt = Math.sin(w - 0.9) * 0.07 * k * mirror; dy = -Math.abs(Math.cos(w)) * 0.012 * k;
    squash = Math.sin(t * 1.7 + i) * 0.006; nod = 0.4 * Math.max(0, Math.sin(w * 0.5 + i));
  } else if (style === "dance") {
    const tempo = unison ? 1 : a.tempo;
    const w = q * Math.PI * tempo, c = Math.cos(w), up = Math.sin(q * Math.PI) ** 2;
    const step = Math.sign(c) * Math.pow(Math.abs(c), 0.6);
    dx = step * 0.04 * k * mirror; dy = -up * 0.042 * k; squash = (0.5 - up) * 0.036 * k;
    rot = -Math.cos(w - 0.55) * 0.036 * k * mirror; sway = Math.cos(w - 0.35) * 0.07 * k * mirror; tilt = Math.cos(w - 1.05) * 0.1 * k * mirror;
    nod = Math.exp(-5 * frac) * 0.8 * k;
    // Every fourth bar of the chorus: a small jump together.
    if (unison && Math.floor(q / 4) % 2 === 1 && q % 4 > 3) { const j = Math.sin((q % 1) * Math.PI); dy -= j * 0.05 * k; squash -= j * 0.02; }
  } else {
    const drop = Math.exp(-4.5 * frac), w = q * Math.PI * 0.5, s = Math.sin(w), side = Math.sign(s) * Math.pow(Math.abs(s), 0.5);
    dy = drop * 0.03 * k - 0.012 * k; squash = drop * 0.03 * k; nod = drop * 1.5 * k;
    dx = side * 0.034 * k * mirror; rot = side * 0.04 * k * mirror; sway = Math.sin(w - 0.4) * 0.075 * k * mirror; tilt = -Math.sin(w - 0.8) * 0.09 * k * mirror;
  }
  if (end > 0) {
    // Last pose: they close in, lean on each other and hold still, breathing.
    const e = soft(end), still = 1 - e;
    dx *= still; dy *= still; rot *= still; sway *= still; tilt *= still; nod *= still; squash *= still;
    const mid = a.mid ?? i - (n - 1) / 2;
    rot += (good ? -mid * 0.05 : 0) * e; tilt += (good ? -mid * 0.06 + (n === 1 ? 0.05 : 0) : 0.02) * e; dy += (good ? -0.012 : 0.02) * e; nod += (good ? 0 : 1.6) * e;
    squash += Math.sin(t * 2.4 + i) * 0.004;
  }
  // Overlap: the head arrives a little later than the body.
  const target = dx * ph;
  const v = (target - a.prevX) / Math.max(dt, 0.004); a.prevX = target;
  a.lagX += ((-v * 0.028) - a.lagX) * Math.min(1, dt * 11);
  a.x = a.px + target + a.wob * ph * 0.05; a.y = a.py + (dy + a.hop) * ph; a.s = a.ps * a.fit;
  a.rot = rot + a.wob * 0.16; a.sx = 1 + squash * 0.8 + Math.max(0, a.hop) * 0.6; a.sy = 1 - squash - a.hop * 0.35;
  a.sway = sway; a.tilt = tilt - a.wob * 0.2; a.nod = nod; a.lag = Math.max(-0.03, Math.min(0.03, a.lagX / ph));
}

/** Stamps the performer, bent strip by strip. m = scale from CSS px to canvas px, already with the camera. */
export function drawActor(x: Ctx, a: Actor, cx: number, cy: number, m: number, ph: number) {
  if (!a.ready) return;
  const h = ph * a.s * m, w = (h * IW) / IH;
  const cos = Math.cos(a.rot), sin = Math.sin(a.rot);
  const strips = a.strips ?? STRIPS, lw = a.lit.width, lh = a.lit.height, sh = lh / strips, dh = h / strips;
  const neck = a.chin, squeeze = 1 - Math.min(0.05, a.nod * 0.022);
  const m11 = cos * a.sx, m12 = sin * a.sx, m21 = -sin * a.sy, m22 = cos * a.sy;
  let dx0 = bend(a, 0) * w;
  for (let i = 0; i < strips; i++) {
    const v0 = i / strips, dx1 = bend(a, (i + 1) / strips) * w;
    // Nodding: the head comes down a little towards the neck.
    const y = v0 < neck ? -h * (1 - neck) - (neck - v0) * h * squeeze : -h + i * dh;
    const over = i === strips - 1 ? 0 : 1.2, slant = (dx1 - dx0) / dh;
    // Each strip leans so that it meets the next one exactly: no steps along the hair.
    const ox = -w / 2 + dx0 - slant * y;
    x.setTransform(m11, m12, m11 * slant + m21, m12 * slant + m22, cx + m11 * ox, cy + m12 * ox);
    x.drawImage(a.lit, 0, i * sh, lw, Math.min(lh - i * sh, sh + (over * sh) / dh), 0, y, w, dh + over);
    dx0 = dx1;
  }
  // Raised at the back or on the way: the clothes go on down to the floor, so nobody is cut in the air.
  if (a.under && a.under > 0.01) {
    const ox = -w / 2 + dx0;
    x.setTransform(m11, m12, m21, m22, cx + m11 * ox, cy + m12 * ox);
    x.drawImage(a.lit, 0, lh * 0.95, lw, lh * 0.04, 0, -1, w, a.under * ph * m + 1);
  }
}

/** Glitter on the clothes: a few points that flash in turn. Call with the "lighter" mode on. */
export function drawGlitter(x: Ctx, a: Actor, star: Sprite, cx: number, cy: number, m: number, ph: number, t: number, level: number) {
  const h = ph * a.s * m, w = (h * IW) / IH, cos = Math.cos(a.rot), sin = Math.sin(a.rot);
  for (let i = 0; i < a.sequins.length; i += 2) {
    const k = Math.sin(t * (1.1 + (i % 6) * 0.17) + i * 2.4 + a.fx * 9);
    if (k < 0.55) continue;
    const v = a.sequins[i + 1], lx = ((a.sequins[i] - 0.5) * w + bend(a, v) * w) * a.sx, ly = -(1 - v) * h * a.sy;
    const z = h * 0.085 * (0.5 + k * 0.5);
    x.globalAlpha = (k - 0.55) * 2 * level;
    x.drawImage(star, cx + cos * lx - sin * ly - z / 2, cy + sin * lx + cos * ly - z / 2, z, z);
  }
}

/** Sideways bend of the body at height v (0 top of the picture, 1 bottom), as a part of its width. */
function bend(a: Actor, v: number) {
  const neck = a.chin, head = v >= neck + 0.1 ? 0 : v <= neck - 0.06 ? 1 : (neck + 0.1 - v) / 0.16;
  return a.sway * Math.sin((1 - v) * 2.1) * 0.62 + a.tilt * Math.max(0, neck - v) + a.lag * head;
}
