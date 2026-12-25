import { mix, rgb, rgba } from "./palette.ts";

/**
 * Everything soft or detailed is painted once into small canvases here and then only stamped:
 * glows, light beams, haze, flares and our lightstick. No blur filter is ever used in a frame.
 */
export type Sprite = HTMLCanvasElement;
type Ctx = CanvasRenderingContext2D;

/**
 * Pictures live in the memory of the graphics card, and the browser only gives it back when it feels like
 * it. Each stage keeps a list of its own pictures and empties them all when it closes, so playing several
 * songs in a row never piles them up.
 */
export type Shelf = Set<Sprite>;
let shelf: Shelf | null = null;
/** From now on new pictures belong to `mine`. Call the returned function at the end (no `await` in between). */
export function shelve(mine: Shelf | null) {
  const before = shelf;
  shelf = mine;
  return () => { shelf = before; };
}
export function clearShelf(mine: Shelf) {
  wipe(...mine);
  mine.clear();
}

export function canvas(w: number, h: number): [Sprite, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  shelf?.add(c);
  return [c, c.getContext("2d")!];
}

/** Throws pictures away now, without waiting for the browser to clean up. */
export function wipe(...used: Sprite[]) { for (const c of used) { c.width = 0; c.height = 0; } }

/** A canvas to work on once and `wipe`: it stays in the main memory, away from the graphics card. */
export function scratch(w: number, h: number): [Sprite, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext("2d", { willReadFrequently: true })!];
}

/** Small seeded generator: the set is the same every time. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round light. `core` 0..1 = how much of the middle is white. */
export function glow(color: string, size = 128, core = 0.25): Sprite {
  const [c, x] = canvas(size, size);
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, rgba(mix(color, "#ffffff", Math.min(1, core * 2.2)), 1));
  g.addColorStop(Math.max(0.04, core * 0.35), rgba(mix(color, "#ffffff", core), 0.8));
  g.addColorStop(0.32, rgba(color, 0.3));
  g.addColorStop(0.62, rgba(color, 0.075));
  g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}

/** A bubble: a thin edge of light and a small shine. */
export function ring(color: string, size = 64): Sprite {
  const [c, x] = canvas(size, size), r = size / 2;
  const g = x.createRadialGradient(r, r, r * 0.55, r, r, r * 0.94);
  g.addColorStop(0, rgba(color, 0)); g.addColorStop(0.78, rgba(mix(color, "#ffffff", 0.3), 0.55)); g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  x.fillStyle = "rgba(255,255,255,0.85)"; x.beginPath(); x.ellipse(r * 0.68, r * 0.62, r * 0.13, r * 0.08, -0.7, 0, Math.PI * 2); x.fill();
  return c;
}

/** A cone of light seen from the side: thin white start, soft wide end. Drawn from the top centre down. */
export function beam(color: string, w = 128, h = 384, spread = 0.86): Sprite {
  const [c, x] = canvas(w, h);
  const img = x.createImageData(w, h);
  const [r, g, b] = rgb(color);
  for (let j = 0; j < h; j++) {
    const v = j / h;
    const half = (0.035 + v * spread * 0.5) * w;
    const fall = Math.pow(1 - v, 1.35) * (0.4 + 0.6 * Math.min(1, v * 14));
    const white = Math.pow(1 - v, 5) * 0.85;
    for (let i = 0; i < w; i++) {
      const d = Math.abs(i + 0.5 - w / 2) / half;
      if (d >= 1.25) continue;
      const edge = Math.max(0, 1 - d / 1.25);
      const a = (edge * edge * (3 - 2 * edge)) * 0.62 + Math.exp(-d * d * 7) * 0.38;
      const k = (j * w + i) * 4;
      const wh = white * Math.exp(-d * d * 3);
      img.data[k] = r + (255 - r) * wh;
      img.data[k + 1] = g + (255 - g) * wh;
      img.data[k + 2] = b + (255 - b) * wh;
      img.data[k + 3] = 255 * a * fall;
    }
  }
  x.putImageData(img, 0, 0);
  return c;
}

function noise(seed: number, size: number) {
  const r = seeded(seed);
  const grid = Float32Array.from({ length: size * size }, () => r());
  const s = (t: number) => t * t * (3 - 2 * t);
  return (px: number, py: number) => {
    const xi = Math.floor(px), yi = Math.floor(py);
    const fx = s(px - xi), fy = s(py - yi);
    const at = (i: number, j: number) => grid[(((j % size) + size) % size) * size + (((i % size) + size) % size)];
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx;
    return a + (b - a) * fy;
  };
}

/**
 * Painted smoke: soft noise with stepped edges, like the clouds in our backgrounds, so it reads as
 * brush work and not as a plain blur. Tiles sideways.
 */
export function haze(color: string, seed: number, w = 384, h = 160): Sprite {
  const [c, x] = canvas(w, h);
  const img = x.createImageData(w, h);
  const n = noise(seed, 8), m = noise(seed + 9, 16), f = noise(seed + 21, 32);
  const [r, g, b] = rgb(color);
  for (let j = 0; j < h; j++) {
    const v = j / h;
    const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, v))) ** 1.2;
    for (let i = 0; i < w; i++) {
      const u = i / w;
      const val = n(u * 8, v * 3) * 0.55 + m(u * 16, v * 7) * 0.3 + f(u * 32, v * 15) * 0.15;
      const step = (t: number, e: number) => Math.min(1, Math.max(0, (val - t) / e));
      const a = (step(0.4, 0.22) * 0.4 + step(0.52, 0.035) * 0.25 + step(0.62, 0.03) * 0.22) * fade;
      const k = (j * w + i) * 4;
      img.data[k] = r; img.data[k + 1] = g; img.data[k + 2] = b;
      img.data[k + 3] = 255 * a;
    }
  }
  x.putImageData(img, 0, 0);
  return c;
}

/** Four-point light flare for sparks and glints. */
export function flare(color: string, size = 96): Sprite {
  const [c, x] = canvas(size, size);
  const m = size / 2;
  x.globalCompositeOperation = "lighter";
  x.drawImage(glow(color, size, 0.6), size * 0.2, size * 0.2, size * 0.6, size * 0.6);
  for (const [rx, ry] of [[1, 0.055], [0.055, 1]]) {
    x.save();
    x.translate(m, m);
    x.scale(rx, ry);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, m);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, rgba(mix(color, "#ffffff", 0.6), 0.6));
    g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g;
    x.beginPath(); x.arc(0, 0, m, 0, Math.PI * 2); x.fill();
    x.restore();
  }
  return c;
}

/** Our mark: a rounded star with two little monster horns. Used on the LED wall and on the lightsticks. */
export function hornStar(x: Ctx, cx: number, cy: number, r: number, turn = 0) {
  x.save();
  x.translate(cx, cy);
  x.rotate(turn);
  x.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + Math.PI / 5;
    const b = a + Math.PI / 5;
    const o = r * (i === 4 ? 0.92 : 1), n = r * 0.56;
    const px = Math.cos(a) * o, py = Math.sin(a) * o;
    const qx = Math.cos(b) * n, qy = Math.sin(b) * n;
    if (i === 0) x.moveTo(px * 0.94, py * 0.94);
    else x.lineTo(px * 0.94, py * 0.94);
    x.quadraticCurveTo(px * 1.04, py * 1.04, px * 0.9 + qx * 0.12, py * 0.9 + qy * 0.12);
    x.lineTo(qx, qy);
  }
  x.closePath();
  // Horns: two small curved spikes on the upper points.
  for (const s of [-1, 1]) {
    x.moveTo(s * r * 0.34, -r * 0.66);
    x.quadraticCurveTo(s * r * 0.42, -r * 1.16, s * r * 0.86, -r * 1.3);
    x.quadraticCurveTo(s * r * 0.86, -r * 0.92, s * r * 0.68, -r * 0.5);
    x.closePath();
  }
  x.restore();
}

/** Loads one picture; resolves to null when it fails, so the show always goes on. */
export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((done) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = src;
  });
}

/** One-off blur by scaling down and up (works in every browser; never used inside a frame). `wipe` it after use. */
export function soften(src: CanvasImageSource, w: number, h: number, factor: number): Sprite {
  const [small, s] = scratch(w / factor, h / factor);
  s.imageSmoothingQuality = "high";
  s.drawImage(src, 0, 0, small.width, small.height);
  const [out, o] = scratch(w, h);
  o.imageSmoothingQuality = "high";
  o.drawImage(small, 0, 0, w, h);
  wipe(small);
  return out;
}
