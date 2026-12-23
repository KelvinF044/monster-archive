import type { MvSet } from "../../mv.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { beam, canvas, flare, glow, haze, ring, scratch, wipe, type Sprite } from "../../stage/scene/sprites.ts";
import { clamp, hash, loop, SET_LIGHT, TAU } from "./look.ts";
import { pointOf, type Scenery, type View } from "./places.ts";

/**
 * What moves in each place: the light behind the people (`behind`) and what passes between them and the lens (`front`), out
 * of focus. Everything is stamped from small pictures and depends only on the time.
 */
type Ctx = CanvasRenderingContext2D;
export type Air = {
  W: number; H: number; t: number;
  /** Beats, and the pulse of the last one (1 → 0). */
  b: number; pulse: number;
  view: View; place: Scenery;
  /** How far the lens slid, in widths; how close it came (1 = start). */
  slide: number; close: number;
  /** 0 simple, 1 full, 2 grand. */
  level: number; energy: number; calm: boolean;
  /** Close-ups let more of the front through. */
  near: boolean; /** Many people, up to the edges: the sides stay clear. */ crowd: boolean;
};
export type Kit = { set: MvSet; beam: Sprite; beam2: Sprite; glow: Sprite; warm: Sprite; haze: Sprite; dot: Sprite; star: Sprite; bubble: Sprite; things: Sprite[] };

/** Draws something once and leaves it out of focus. */
function soft(w: number, h: number, blur: number, paint: (x: Ctx) => void): Sprite {
  const [a, x] = scratch(w, h);
  paint(x);
  const [s, y] = scratch(Math.max(2, w / blur), Math.max(2, h / blur)), [out, o] = canvas(w / 2, h / 2);
  y.imageSmoothingQuality = "high"; y.drawImage(a, 0, 0, s.width, s.height);
  o.imageSmoothingQuality = "high"; o.drawImage(s, 0, 0, w / 2, h / 2);
  wipe(a, s);
  return out;
}
const cloudAt = (x: Ctx, cx: number, cy: number, z: number) => { x.beginPath(); for (const [a, b, r] of [[-1.1, 0.1, 0.5], [-0.5, -0.32, 0.66], [0.25, -0.42, 0.74], [0.9, -0.05, 0.56], [0, 0.2, 0.9]]) { x.moveTo(cx + a * z + r * z, cy + b * z); x.arc(cx + a * z, cy + b * z, r * z, 0, TAU); } x.fill(); };

export function buildKit(set: MvSet): Kit {
  const l = SET_LIGHT[set], things: Sprite[] = [];
  if (set === "warehouse") {
    // A chain near the lens, a chain further away, and a hook.
    for (const blur of [9, 4]) things.push(soft(90, 760, blur, (x) => { for (let i = 0; i < 13; i++) { const y = 20 + i * 58; x.lineWidth = 15; x.strokeStyle = "#0c070a"; x.beginPath(); if (i % 2) { x.moveTo(45, y - 26); x.lineTo(45, y + 34); } else x.ellipse(45, y, 21, 36, 0, 0, TAU); x.stroke(); x.lineWidth = 4; x.strokeStyle = "rgba(255,80,80,0.75)"; x.beginPath(); if (i % 2) { x.moveTo(40, y - 22); x.lineTo(40, y + 28); } else x.ellipse(42, y, 21, 36, 0, Math.PI * 0.6, Math.PI * 1.4); x.stroke(); } }));
  } else if (set === "ballroom") {
    // Thin curtain, and drops of the chandelier.
    things.push(soft(420, 760, 7, (x) => { const g = x.createLinearGradient(0, 0, 420, 0); g.addColorStop(0, "rgba(225,234,255,0.85)"); g.addColorStop(0.25, "rgba(170,190,240,0.5)"); g.addColorStop(0.45, "rgba(235,241,255,0.7)"); g.addColorStop(0.7, "rgba(150,172,228,0.35)"); g.addColorStop(1, "rgba(220,230,255,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(330, 0); x.bezierCurveTo(300, 260, 420, 460, 250, 760); x.lineTo(0, 760); x.fill(); }));
    things.push(soft(60, 200, 3, (x) => { x.strokeStyle = "rgba(235,242,255,0.8)"; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 0); x.lineTo(30, 120); x.stroke(); x.fillStyle = "rgba(240,246,255,0.95)"; x.beginPath(); x.moveTo(30, 112); x.lineTo(50, 150); x.lineTo(30, 192); x.lineTo(10, 150); x.fill(); x.fillStyle = "rgba(140,170,240,0.8)"; x.beginPath(); x.moveTo(30, 112); x.lineTo(50, 150); x.lineTo(30, 192); x.fill(); }));
  } else if (set === "laundry") {
    // Clothes on the line, very close to the lens.
    for (const [c, d] of [["#ff5fae", "#a8246e"], ["#4fb8ff", "#1c5fa8"], ["#e3ea5a", "#8f9a24"]]) things.push(soft(300, 330, 9, (x) => { x.fillStyle = c; x.beginPath(); x.moveTo(100, 14); x.quadraticCurveTo(150, 46, 200, 14); x.lineTo(284, 84); x.lineTo(246, 142); x.lineTo(214, 118); x.quadraticCurveTo(210, 220, 226, 306); x.quadraticCurveTo(150, 330, 74, 306); x.quadraticCurveTo(90, 220, 86, 118); x.lineTo(54, 142); x.lineTo(16, 84); x.closePath(); x.fill(); x.fillStyle = d; x.beginPath(); x.moveTo(176, 90); x.quadraticCurveTo(180, 220, 226, 306); x.quadraticCurveTo(200, 318, 160, 320); x.fill(); }));
  } else if (set === "clouds") {
    for (const [c, d] of [["#ffffff", "#bcd0f5"], ["#ffeaf7", "#c9b6f0"]]) things.push(soft(640, 330, 11, (x) => { x.fillStyle = d; cloudAt(x, 320, 215, 170); x.fillStyle = c; cloudAt(x, 312, 185, 160); }));
    things.push(soft(200, 420, 2, (x) => { x.strokeStyle = "rgba(255,255,255,0.9)"; x.lineWidth = 3; x.beginPath(); x.moveTo(100, 0); x.lineTo(100, 230); x.stroke(); x.translate(100, 310); const p = (k: number, r: number) => [Math.cos(-Math.PI / 2 + (k * Math.PI) / 5) * r, Math.sin(-Math.PI / 2 + (k * Math.PI) / 5) * r] as const; for (let k = 0; k < 10; k++) { const a = p(k, k % 2 ? 40 : 92), b = p(k + 1, k % 2 ? 92 : 40); x.fillStyle = k % 2 ? "#fff8dc" : "#e6d3a8"; x.beginPath(); x.moveTo(0, 0); x.lineTo(...a); x.lineTo(...b); x.fill(); } }));
  } else if (set === "platform") {
    // A pillar that crosses the lens, and the windows of a train.
    things.push(soft(260, 760, 14, (x) => { const g = x.createLinearGradient(0, 0, 260, 0); g.addColorStop(0, "rgba(4,24,26,0)"); g.addColorStop(0.16, "#06201f"); g.addColorStop(0.4, "#1c5a58"); g.addColorStop(0.55, "#0f3c3b"); g.addColorStop(0.86, "#03100f"); g.addColorStop(1, "rgba(4,24,26,0)"); x.fillStyle = g; x.fillRect(0, 0, 260, 760); }));
    things.push(soft(620, 300, 10, (x) => { const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "rgba(255,214,128,0)"); g.addColorStop(0.3, "rgba(255,220,140,0.95)"); g.addColorStop(0.7, "rgba(255,200,110,0.9)"); g.addColorStop(1, "rgba(255,190,90,0)"); x.fillStyle = g; for (const i of [0, 1, 2]) x.fillRect(24 + i * 200, 0, 150, 300); }));
  } else if (set === "arcade") {
    // Signs of light: a heart, a star, an arrow. Close to the lens, only their colour is left.
    const neon = (color: string, shape: (x: Ctx) => void) => things.push(soft(240, 240, 3.2, (x) => { x.translate(120, 120); x.lineJoin = "round"; for (const [w, c] of [[30, rgba(color, 0.3)], [15, color], [5, "#ffffff"]] as const) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); shape(x); x.stroke(); } }));
    neon("#ff4fa0", (x) => { x.moveTo(0, 70); x.bezierCurveTo(-120, -10, -60, -100, 0, -34); x.bezierCurveTo(60, -100, 120, -10, 0, 70); });
    neon("#4fe6ff", (x) => { for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 36 : 80; if (i) x.lineTo(Math.cos(a) * r, Math.sin(a) * r); else x.moveTo(0, -80); } });
    neon("#ffe14a", (x) => { x.moveTo(-70, -60); x.lineTo(0, 0); x.lineTo(-70, 60); x.moveTo(0, -60); x.lineTo(70, 0); x.lineTo(0, 60); });
  } else if (set === "rink") {
    // The rail of the rink, near the lens.
    things.push(soft(900, 150, 10, (x) => { x.fillStyle = "#3a0c16"; x.fillRect(0, 40, 900, 110); x.fillStyle = "#ffbe4a"; x.fillRect(0, 34, 900, 26); x.fillStyle = "#fff1d2"; x.fillRect(0, 38, 900, 7); x.fillStyle = "#7d1f2c"; for (let i = 0; i < 9; i++) x.fillRect(i * 104 + 20, 66, 50, 84); }));
  } else {
    // A string of lamps over the terrace.
    things.push(soft(900, 200, 5, (x) => { x.strokeStyle = "#0b0c36"; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 10); x.quadraticCurveTo(450, 190, 900, 10); x.stroke(); for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9, y = 10 + 360 * k * (1 - k) * 0.5 + 18; const g = x.createRadialGradient(k * 900, y, 0, k * 900, y, 36); g.addColorStop(0, "#fff6d8"); g.addColorStop(0.35, "rgba(255,196,96,0.95)"); g.addColorStop(1, "rgba(255,170,70,0)"); x.fillStyle = g; x.fillRect(k * 900 - 36, y - 36, 72, 72); } }));
  }
  const dotColor = set === "rooftop" ? "#ffffff" : set === "warehouse" ? "#ff7a3a" : l.glow;
  return { set, beam: beam(l.glow, 96, 320), beam2: beam(set === "ballroom" ? "#cfe0ff" : l.right, 96, 320), glow: glow(l.glow, 128), warm: glow(l.air, 128), haze: haze(l.air, set.length * 7 + 3, 384, 160), dot: glow(dotColor, 48, 0.5), star: flare(l.glow, 72), bubble: ring(set === "laundry" ? "#e9c6ff" : "#ffffff", 96), things };
}

const put = (x: Ctx, s: Sprite, cx: number, cy: number, w: number, h: number, a: number, turn = 0) => {
  if (a <= 0.004) return;
  x.globalAlpha = Math.min(1, a);
  if (!turn) { x.drawImage(s, cx - w / 2, cy - h / 2, w, h); return; }
  x.save(); x.translate(cx, cy); x.rotate(turn); x.drawImage(s, -w / 2, -h / 2, w, h); x.restore();
};
/** A cone of light from a point. */
const ray = (x: Ctx, s: Sprite, px: number, py: number, len: number, wide: number, turn: number, a: number) => { if (a <= 0.004) return; x.save(); x.globalAlpha = Math.min(1, a); x.translate(px, py); x.rotate(turn); x.drawImage(s, -wide / 2, 0, wide, len); x.restore(); };

/** Light and air between the place and the people. */
export function behind(x: Ctx, k: Kit, a: Air) {
  const { W, H, t, b, pulse, level, energy, view, place } = a, S = Math.max(W, H), at = (i: number) => { const [px, py] = place.spec.lamps[i % place.spec.lamps.length]; return pointOf(place.spec, view, W, H, px / 700, py / 400); };
  const floor = pointOf(place.spec, view, W, H, 0.5, place.spec.floor)[1];
  x.save(); x.globalCompositeOperation = "lighter";
  if (k.set === "rink") {
    const [lx, ly] = at(0), n = 6 + level * 2;
    for (let i = 0; i < n; i++) ray(x, k.beam, lx, ly, S * 0.95, S * 0.13, (i / n) * TAU + b * 0.11, 0.2 + 0.16 * pulse);
    put(x, k.star, lx, ly, S * (0.22 + 0.05 * pulse), S * (0.22 + 0.05 * pulse), 0.8, t * 0.2);
  } else if (k.set === "warehouse") {
    const [lx, ly] = at(0);
    // The fan cuts the light: the rays switch on and off as it turns.
    for (let i = 0; i < 7; i++) ray(x, k.beam, lx, ly, S * 0.8, S * 0.12, -0.35 - i * 0.24, (0.16 + 0.3 * Math.max(0, Math.sin(t * 5 + i * 1.9))) * (0.7 + 0.5 * pulse));
    if (level) for (let i = 0; i < level * 2; i++) ray(x, k.beam2, W * (0.12 + i * 0.25), -H * 0.03, H * 0.95, S * 0.1, Math.sin(b * 0.4 + i * 2) * 0.42, 0.2 + 0.4 * pulse * (energy > 2 ? 1 : 0.5));
  } else if (k.set === "ballroom") {
    for (let i = 1; i < 4; i++) { const [lx, ly] = at(i); ray(x, k.beam, lx, ly - H * 0.1, S * 0.72, S * 0.26, -0.72 + Math.sin(t * 0.3 + i) * 0.03, 0.3 + 0.08 * Math.sin(t * 0.7 + i * 2)); }
    const [cx, cy] = at(0); put(x, k.glow, cx, cy, S * 0.34, S * 0.3, 0.34 + 0.16 * pulse);
    for (let i = 0; i < 5; i++) put(x, k.star, cx + (hash(i) - 0.5) * W * 0.1, cy + (hash(i, 2) - 0.3) * H * 0.1, S * 0.04, S * 0.04, Math.max(0, Math.sin(t * 2.1 + i * 1.9)), 0.4);
  } else if (k.set === "platform") {
    // Lamps of the ceiling, and the light of a train that passes.
    for (let i = 0; i < 2; i++) { const [lx, ly] = at(i); ray(x, k.beam2, lx, ly, H * 0.9, S * 0.34, 0, 0.2 + 0.08 * pulse); }
    const go = loop(t * 0.62, 1.9);
    put(x, k.things[1], W * (1.5 - go * 1.6), H * 0.42, W * 1.25, H * 0.5, 0.2);
    const [vx, vy] = pointOf(place.spec, view, W, H, place.spec.far[0], place.spec.far[1]);
    put(x, k.star, vx, vy, S * 0.14, S * 0.14, 0.5 + 0.5 * pulse);
  } else if (k.set === "arcade") {
    const [lx, ly] = at(0); ray(x, k.beam2, lx, ly, H * 0.95, S * 0.3, 0, 0.34 + 0.12 * pulse);
    for (let i = 0; i < 6; i++) { const on = Math.floor(b * 2 + i * 1.7) % 3 === 0 ? 0.32 : 0.12; put(x, i % 2 ? k.warm : k.glow, W * (i < 3 ? 0.03 + i * 0.09 : 0.97 - (i - 3) * 0.09), H * (0.42 + (i % 3) * 0.09), S * 0.3, S * 0.3, on * (0.8 + 0.4 * pulse)); }
  } else if (k.set === "laundry") {
    for (const i of [0, 1]) { const [lx, ly] = at(i); put(x, i ? k.warm : k.glow, lx, ly, S * 0.42, S * 0.34, 0.2 + 0.16 * pulse, i ? -0.6 : 0.6); }
  } else if (k.set === "clouds") {
    const [lx, ly] = at(0); put(x, k.glow, lx, ly, S * 0.7, S * 0.7, 0.34 + 0.06 * Math.sin(t));
    for (let i = 0; i < 4; i++) ray(x, k.beam, lx - W * 0.05, ly - H * 0.2, S * 0.9, S * 0.2, 0.5 + i * 0.32 + Math.sin(t * 0.25 + i) * 0.05, 0.16);
  } else for (let i = 0; i < 3; i++) { const [lx, ly] = at(i); put(x, k.glow, lx, ly, S * 0.3, S * 0.26, 0.24 + 0.1 * Math.sin(t * 1.3 + i * 2)); }
  // Haze over the floor.
  const thick = k.set === "warehouse" ? 0.42 : k.set === "platform" || k.set === "ballroom" ? 0.26 : k.set === "clouds" ? 0.3 : 0.16;
  for (let i = 0; i < 2; i++) { const w = S * (0.9 + i * 0.3), off = loop(t * W * (0.016 + i * 0.012) - a.slide * W * (0.3 + i * 0.2), w); for (let px = -w + off; px < W + w * 0.5; px += w) put(x, k.haze, px + w / 2, floor + H * (0.02 + i * 0.07), w, H * 0.3, thick * (0.8 + 0.2 * Math.sin(t * 0.5 + i))); }
  x.restore();
}

/** What passes between the people and the lens. */
export function front(x: Ctx, k: Kit, a: Air) {
  const { W, H, t, b, pulse, level, energy, slide, close, calm } = a, S = Math.max(W, H), U = Math.min(W, H), n = 1 + level * 0.5;
  x.save();
  /** Sideways place of a thing that repeats: the closer it is, the faster it passes. */
  const pass = (i: number, gap: number, deep: number) => { const span = W + gap * 2; return loop(i * gap - slide * W * deep, Math.max(span, gap * 3)) - gap; };
  const grow = 1 + (close - 1) * 2.4;
  /** What passes over the middle of a close picture lets the face through. */
  const clear = (px: number, least = 0.3) => { const d = Math.abs(px / W - 0.5) * 2; return least + (1 - least) * clamp((d - 0.3) / 0.45); };
  if (k.set === "rooftop" || k.set === "clouds") {
    // Snow in three depths; in the sky, light dust that goes up.
    const up = k.set === "clouds";
    if (up) x.globalCompositeOperation = "lighter";
    for (let i = 0; i < Math.round(54 * n); i++) {
      const d = i % 6 === 0 ? 2 : i % 2, v = [0.075, 0.12, 0.26][d] * (up ? -0.32 : 1), size = [0.008, 0.013, 0.05][d] * U * (0.7 + hash(i, 4) * 0.7);
      const px = loop(hash(i) * W * 1.2 + Math.sin(t * 0.8 + i) * W * 0.02 - slide * W * [0.3, 0.7, 1.7][d] - t * W * 0.02, W * 1.2) - W * 0.1, py = loop(hash(i, 2) * H * 1.2 + t * H * v, H * 1.2) - H * 0.1;
      put(x, k.dot, px, py, size * 2, size * 2, d === 2 ? 0.4 : 0.85);
    }
  }
  if (k.set === "rooftop") {
    const w = S * 0.72; for (let i = 0; i < 3; i++) put(x, k.things[0], pass(i, w * 0.96, 1.5) + w * 0.3, H * (a.near ? 0.02 : 0.045), w * grow, w * 0.22 * grow, 0.95);
  } else if (k.set === "clouds") {
    x.globalCompositeOperation = "source-over";
    for (let i = 0; i < 2; i++) { const px = pass(i, W * 0.72 + U * 0.3, 1.3) + W * 0.06; put(x, k.things[2], px, H * (0.13 + 0.05 * i) + Math.sin(t * 0.8 + i) * H * 0.008, U * 0.2 * grow, U * 0.42 * grow, 0.95 * clear(px), Math.sin(t * 0.9 + i * 2) * 0.06); }
    const w = S * 0.62; for (let i = 0; i < 4; i++) put(x, k.things[i % 2], pass(i, w * 0.62, i % 2 ? 1.9 : 1.2) + t * W * 0.012, H * (a.near ? 1.02 : 0.99) + (i % 2) * H * 0.035, w * grow, w * 0.42 * grow, 0.96);
  } else if (k.set === "warehouse") {
    for (let i = 0; i < 4; i++) { const big = i % 2 === 0, w = U * (big ? 0.17 : 0.085) * grow; const px = pass(i, W * 0.42, big ? 2.2 : 1.1) + (i % 2 ? W * 0.05 : -W * 0.02); put(x, k.things[big ? 0 : 1], px, H * (big ? 0.24 : 0.12), w, w * 8, 0.96 * clear(px), Math.sin(t * 0.7 + i * 1.7) * 0.035 + slide * 0.12); }
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < Math.round((16 + energy * 8) * n); i++) { const life = loop(t * (0.22 + hash(i, 3) * 0.22) + hash(i), 1), px = loop(hash(i, 2) * W + Math.sin(t * 1.4 + i) * W * 0.03 + life * W * 0.1 - slide * W * 0.8, W), z = U * (0.008 + hash(i, 5) * 0.014) * (i % 7 ? 1 : 2.6); put(x, k.dot, px, H * (1.05 - life * 1.1), z, z, (1 - life) * 0.95); }
  } else if (k.set === "ballroom") {
    const side = slide > 0 ? 0 : 1, w = U * (a.crowd ? 0.2 : 0.62);
    x.save(); if (side) { x.translate(W, 0); x.scale(-1, 1); }
    x.transform(1, 0, Math.sin(t * 0.9) * 0.03, 1, 0, 0);
    put(x, k.things[0], w * 0.24 - Math.abs(slide) * W * 0.8 - (close - 1) * W * 0.3 + Math.sin(t * 0.7) * W * 0.008, H * 0.5, w * (1 + Math.sin(t * 1.1) * 0.05), H * 1.1, 0.88); x.restore();
    for (let i = 0; i < 6; i++) put(x, k.things[1], pass(i, W * 0.24, 1.6), H * (0.02 + 0.05 * hash(i)), U * 0.055 * grow, U * 0.19 * grow, 0.8, Math.sin(t + i) * 0.04);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < Math.round(26 * n); i++) { const z = U * (0.006 + hash(i, 5) * 0.012); put(x, k.dot, loop(hash(i) * W + t * W * 0.012 - slide * W * 0.7, W), loop(hash(i, 2) * H + Math.sin(t * 0.4 + i) * H * 0.04 - t * H * 0.008, H), z, z, 0.3 + 0.6 * Math.max(0, Math.sin(t * 1.3 + i * 2.2))); }
  } else if (k.set === "laundry") {
    const w = U * 0.52; for (let i = 0; i < 3; i++) { const px = pass(i, W * 0.6 + w * 0.3, 2) - W * 0.04; put(x, k.things[i], px, w * 0.36, w * grow, w * 1.1 * grow, 0.95 * clear(px, 0), Math.sin(t * 1.1 + i * 2) * 0.07); }
    for (let i = 0; i < Math.round(20 * n); i++) { const big = i % 6 === 0, z = U * (big ? 0.13 : 0.026 + hash(i, 4) * 0.045) * (big ? grow : 1), v = 0.05 + hash(i, 3) * 0.08; put(x, k.bubble, loop(hash(i) * W + Math.sin(t * 0.9 + i * 1.7) * W * 0.025 - slide * W * (big ? 1.5 : 0.6), W + z) - z / 2, H * 1.08 - loop(hash(i, 2) * H * 1.2 + t * H * v, H * 1.2), z, z, big ? 0.7 : 0.95); }
  } else if (k.set === "rink") {
    const w = S * 0.9; for (let i = 0; i < 3; i++) put(x, k.things[0], pass(i, w * 0.98, 2) + w * 0.2, H * (a.near ? 1.03 : 1.01) - (close - 1) * H * 0.05, w, w * 0.15, 0.97);
    // The mirror ball runs over everything and everybody.
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < Math.round(44 * n); i++) { const u = loop(hash(i) + (calm ? 0 : b * 0.035) * (0.8 + hash(i, 3) * 0.5) - slide * 0.6, 1), z = U * (0.016 + hash(i, 4) * 0.02); x.globalAlpha = Math.min(1, (0.22 + 0.4 * hash(i, 5)) * (0.75 + 0.6 * pulse)); x.drawImage(k.dot, u * W * 1.1 - W * 0.05, hash(i, 2) * H, z * 2.2, z * 1.5); }
  } else if (k.set === "platform") {
    // In a moving shot a pillar crosses the lens.
    const w = U * 0.36; for (let i = 0; i < 2; i++) { const px = pass(i, W * 1.02 + w, 2.6) + W * 0.5; put(x, k.things[0], px, H / 2, w * grow, H * 1.06, 0.98 * clear(px)); }
    x.globalCompositeOperation = "lighter";
    const go = loop(t * 0.62 + 0.5, 1.9); put(x, k.things[1], W * (1.6 - go * 1.8), H * (a.near ? 0.46 : 0.6), W * 0.9, H * 0.62, 0.15);
    for (let i = 0; i < Math.round(12 * n); i++) { const z = U * 0.012; put(x, k.dot, loop(hash(i) * W - t * W * 0.03 - slide * W, W), hash(i, 2) * H, z, z, 0.5); }
  } else {
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) { const w = U * (0.26 + (i % 2) * 0.12) * grow, flick = hash(Math.floor(t * 9), i) < 0.06 ? 0.3 : 1; put(x, k.things[i % 3], pass(i, W * 0.4, 1.8) - W * 0.02, H * (i % 2 ? 0.1 : 0.14) + (i % 4 === 3 ? H * 0.78 : 0), w, w, 0.85 * flick * (0.8 + 0.3 * pulse), 0.12 * (i % 2 ? 1 : -1)); }
    for (let i = 0; i < Math.round(22 * n); i++) { const z = U * (0.008 + hash(i, 4) * 0.01), c = ["#ff5fa8", "#58e6ff", "#ffe14a"][i % 3]; x.globalAlpha = 0.85; x.fillStyle = c; x.fillRect(loop(hash(i) * W - slide * W * 0.9, W), H - loop(hash(i, 2) * H + t * H * (0.06 + hash(i, 3) * 0.1), H), z, z); }
  }
  // Grand: lights that sweep over the lens; every budget keeps the place alive.
  if (level === 2 && !calm) { x.globalCompositeOperation = "lighter"; for (const s of [-1, 1]) ray(x, s < 0 ? k.beam : k.beam2, W * (0.5 + s * 0.62), -H * 0.06, S * 1.05, S * 0.16, s * (0.55 + 0.35 * Math.sin(b * 0.4 + s)), 0.2 + 0.22 * pulse); }
  x.restore();
}
export const inkOf = (set: MvSet, k = 0) => mix(SET_LIGHT[set].ink, "#000000", clamp(k));
