import type { Concept } from "../../debut.ts";
import type { SongStyle } from "../../stage/contract.ts";
import { mix, rgb } from "../../stage/scene/palette.ts";
import { clamp, hash, lerp, loop, out3, type SetLight } from "./look.ts";
import { stamp, type Figure } from "./people.ts";

/**
 * The whole body, for the wide shots: the head and the shoulders are the illustration, arms, waist, clothes and legs are
 * drawn by code in the same ink, in the colours of her own clothes, lit against the light of the place. A pose is eleven
 * angles; the choreography is a list of poses, one for each beat, and she gets there fast and holds, like the real thing.
 * One unit is half of her face (middle to chin). The feet are always on the floor.
 */
type Ctx = CanvasRenderingContext2D;
/** Arm and forearm (from hanging, outwards, in degrees), thigh and knee, for the left and for the right; lean, head, hips. */
export type Moves = [la: number, lb: number, ra: number, rb: number, lh: number, lk: number, rh: number, rk: number, lean: number, head: number, hips: number];
const P: Record<string, Moves> = {
  stand: [14, 8, 14, 8, 3, 0, 3, 0, 0, 0, 0],
  open: [62, -18, 62, -18, 17, 0, 17, 0, 0, 0, 0],
  upR: [38, -92, 168, 6, 5, 4, 20, -12, 4, 6, -0.35],
  upL: [168, 6, 38, -92, 20, -12, 5, 4, -4, -6, 0.35],
  vee: [152, -8, 152, -8, 15, 0, 15, 0, 0, -3, 0],
  frame: [96, 118, 50, -94, 4, 0, 23, -26, -3, 7, 0.3],
  frameL: [50, -94, 96, 118, 23, -26, 4, 0, 3, -7, -0.3],
  side: [90, 0, 96, -96, 6, 0, 34, -34, 7, -5, -0.5],
  sideL: [96, -96, 90, 0, 34, -34, 6, 0, -7, 5, 0.5],
  hips: [46, -96, 46, -96, 11, -4, 11, -4, 0, 0, 0.2],
  low: [44, 34, 44, 34, 42, -58, 42, -58, 0, 4, 0],
  heart: [138, 64, 138, 64, 4, 0, 14, -22, 3, 5, -0.2],
  cross: [34, 112, 34, 112, 12, 0, 12, 0, 0, 8, 0],
  point: [24, 20, 118, 0, 6, 0, 26, -10, -5, 4, -0.3],
  pointL: [118, 0, 24, 20, 26, -10, 6, 0, 5, -4, 0.3],
  kick: [104, -20, 70, 40, 2, 0, 48, -78, -4, 3, 0.25],
  kickL: [70, 40, 104, -20, 48, -78, 2, 0, 4, -3, -0.25],
  float: [110, -26, 74, 14, 5, 0, 22, -40, -5, 8, 0.2],
  floatL: [74, 14, 110, -26, 22, -40, 5, 0, 5, -8, -0.2],
};
/** Sixteen beats for each way of dancing. */
const STEPS: Record<SongStyle, string[]> = {
  ballad: ["stand", "float", "float", "stand", "floatL", "floatL", "heart", "heart", "open", "upR", "upR", "cross", "floatL", "open", "vee", "vee"],
  dance: ["upR", "hips", "upL", "hips", "frame", "frameL", "kick", "open", "side", "sideL", "side", "low", "vee", "heart", "point", "cross"],
  hiphop: ["low", "cross", "side", "low", "point", "pointL", "kick", "low", "open", "cross", "sideL", "side", "low", "vee", "cross", "hips"],
};
const RAD = Math.PI / 180;

/** The pose of a moment. `late`: beats of delay (the wave). `spin`: 0..1 when she turns. */
export function danceAt(style: SongStyle, b: number, late: number, amp: number, own: number): { m: Moves; spin: number } {
  const slow = style === "ballad" ? 0.5 : 1, q = Math.max(0, (b - late) * slow), i = Math.floor(q), k = q - i, list = STEPS[style], from = P[list[loop(i - 1, 16)]], to = P[list[loop(i, 16)]], e = style === "ballad" ? k * k * (3 - 2 * k) : out3(k * 2.1), bob = Math.sin(k * Math.PI);
  const m = from.map((v, n) => lerp(v, to[n], e) * (n < 4 ? 1 : n === 9 ? 1 : 0.6 + 0.4 * amp)) as Moves;
  // Nobody is a copy: a few degrees of her own.
  for (let n = 0; n < 4; n++) m[n] += (hash(own, n + 1) - 0.5) * 9 + bob * 3 * (n % 2 ? 1 : -1);
  const turn = loop(i, 16) === 7 || loop(i, 16) === 15;
  return { m, spin: turn && style !== "hiphop" ? clamp(k * 1.25) : 0 };
}

const by = (a: string, b: string) => { const x = rgb(a), y = rgb(b), c = x.map((v, i) => Math.round((v * y[i]) / 255)); return `#${((c[0] << 16) | (c[1] << 8) | c[2]).toString(16).padStart(6, "0")}`; };

type Cloth = { skirt: "coat" | "shorts" | "puff" | "none" | "tiers"; main: string; hem: string; /** Bare leg or trousers, then what covers it from `from` down. */ leg: string; over: string; from: number; boot: string; trim: string };
/** What the legs wear in each concept. `cloth`: the colour of her own jacket. */
const wear = (concept: Concept, cloth: string, skin: string, own: number): Cloth => {
  if (concept === "elegant") return { skirt: "coat", main: mix(cloth, "#e9eefc", 0.6), hem: "#26315c", leg: "#2a335c", over: "#eef2ff", from: 0.56, boot: "#eef2ff", trim: "#b9c9f0" };
  if (concept === "rebel") return { skirt: "shorts", main: "#1d1822", hem: "#ff2638", leg: "#29212c", over: "#100c13", from: 0.54, boot: "#100c13", trim: "#ff2638" };
  if (concept === "colorful") { const c = ["#ff4fa3", "#ffcf2e", "#1fb0ff", "#22c99a", "#7b4dff"][own % 5]; return { skirt: "puff", main: c, hem: "#ffffff", leg: skin, over: ["#1fb0ff", "#ff4fa3", "#ffffff", "#ffcf2e", "#22c99a"][own % 5], from: 0.66, boot: "#ffffff", trim: "#1a1040" }; }
  if (concept === "retro") { const c = ["#8a2433", "#d9742a", "#6e3524", "#2f6a68"][own % 4]; return { skirt: "none", main: c, hem: "#fff1d2", leg: c, over: c, from: 2, boot: "#fff1d2", trim: "#fff1d2" }; }
  return { skirt: "tiers", main: mix(cloth, "#ffffff", 0.3), hem: "#ffffff", leg: "#e9e2ff", over: "#ffffff", from: 0.86, boot: "#ffffff", trim: "#ffffff" };
};

type Edge = { l: number[]; r: number[] };
/** A part of the body in one piece: three joints, the middle one round, and how wide it is on the way. */
function ribbon(ax: number, ay: number, bx: number, by_: number, cx: number, cy: number, wide: number[], from = 0): Edge {
  const n = 11, l: number[] = [], r: number[] = [], q = 0.2;
  const at = (k: number): [number, number] => {
    // Straight, a short curve at the joint, straight.
    if (k < 0.5 - q / 2) return [lerp(ax, bx, k * 2), lerp(ay, by_, k * 2)];
    if (k > 0.5 + q / 2) return [lerp(bx, cx, k * 2 - 1), lerp(by_, cy, k * 2 - 1)];
    const j = (k - 0.5 + q / 2) / q, p0x = lerp(ax, bx, 1 - q), p0y = lerp(ay, by_, 1 - q), p2x = lerp(bx, cx, q), p2y = lerp(by_, cy, q), i = 1 - j;
    return [i * i * p0x + 2 * i * j * bx + j * j * p2x, i * i * p0y + 2 * i * j * by_ + j * j * p2y];
  };
  for (let i = 0; i <= n; i++) {
    const k = from + (i / n) * (1 - from), [px, py] = at(k), [qx, qy] = at(Math.min(1, k + 0.02)), [ox, oy] = at(Math.max(0, k - 0.02)), a = Math.atan2(qy - oy, qx - ox), v = k * (wide.length - 1), j = Math.min(wide.length - 2, Math.floor(v)), w = lerp(wide[j], wide[j + 1], v - j);
    l.push(px - Math.sin(a) * w, py + Math.cos(a) * w); r.push(px + Math.sin(a) * w, py - Math.cos(a) * w);
  }
  return { l, r };
}
const shape = (c: Ctx, e: Edge) => { c.beginPath(); c.moveTo(e.l[0], e.l[1]); for (let i = 2; i < e.l.length; i += 2) c.lineTo(e.l[i], e.l[i + 1]); for (let i = e.r.length - 2; i >= 0; i -= 2) c.lineTo(e.r[i], e.r[i + 1]); c.closePath(); };

export type BodyLook = { concept: Concept; light: SetLight; /** 0..1: how dark she is (only the edges shine at 1). */ night: number; line: number };

/**
 * Draws one member from head to feet. `x`, `y`: where her feet are; `u`: half of her face in pixels. The face must be composed
 * (people.ts, with `fade`) before.
 */
export function drawBody(c: Ctx, f: Figure, look: BodyLook, x: number, y: number, u: number, { m, spin }: { m: Moves; spin: number }, time: number, own: number, wind = 1) {
  const { concept, light, night } = look, turn = Math.cos(spin * Math.PI * 2), flat = Math.sign(turn || 1) * Math.max(0.34, Math.abs(turn)), [la, lb, ra, rb, lh, lk, rh, rk, lean, head, hips] = m;
  const w = wear(concept, f.raw.cloth, f.raw.skin, own), jacket = f.raw.cloth, sleeve = f.raw.sleeve, ink = mix(light.ink, "#000000", 0.25), high = mix(light.body, light.low, night * 0.7), foot = mix(mix(light.low, light.body, 0.25), light.ink, 0.12 + night * 0.5);
  // Bones, from the hips. y goes down.
  const thigh = 3.2, shin = 3.25, heel = 0.4;
  const legs = [[-1, lh, lk], [1, rh, rk]].map(([s, h, k]) => {
    const kx = s * (0.44 + Math.sin(h * RAD) * thigh), ky = Math.cos(h * RAD) * thigh, a = h + k;
    return { s, hx: s * 0.44, kx, ky, fx: kx + s * Math.sin(a * RAD) * shin, fy: ky + Math.cos(a * RAD) * shin, a, front: Math.abs(h) + Math.abs(k) };
  });
  const down = Math.max(legs[0].fy, legs[1].fy) + heel, tall = 3, tip = lean * RAD, chx = Math.sin(tip) * tall, chy = -Math.cos(tip) * tall;
  const arms = [[-1, la, lb], [1, ra, rb]].map(([s, a, b]) => {
    const sx = chx + s * 1.2 * Math.cos(tip), sy = chy + s * 1.2 * Math.sin(tip) + 0.18, ex = sx + s * Math.sin(a * RAD) * 1.8, ey = sy + Math.cos(a * RAD) * 1.8, q = a + b;
    return { s, sx, sy, ex, ey, wx: ex + s * Math.sin(q * RAD) * 1.7, wy: ey + Math.cos(q * RAD) * 1.7, q, up: a > 60 && q < 190 };
  });
  const solid = c.globalAlpha, lw = Math.max(0.055, look.line / u);
  c.save();
  c.translate(x + hips * u * 0.7, y - down * u); c.scale(u * flat, u);
  c.lineJoin = "round"; c.lineCap = "round";
  // The light comes from above and dies towards the floor.
  const mixes = new Map<string, CanvasGradient>(), paint = (h: string) => {
    let g = mixes.get(h);
    if (!g) { g = c.createLinearGradient(0, -4.2, 0, down); g.addColorStop(0, by(h, high)); g.addColorStop(0.45, by(h, mix(high, foot, 0.55))); g.addColorStop(1, by(h, foot)); mixes.set(h, g); }
    return g;
  };
  const fill = (color: string) => { c.lineWidth = lw * 2; c.strokeStyle = ink; c.stroke(); c.fillStyle = paint(color); c.fill(); };
  /** Shadow on the side away from the lamp, and the edge that the light finds. The brighter side is the left one. */
  const model = (e: Edge, rim = 1) => {
    const left = e.l[8] < e.r[8] ? e.l : e.r, right = left === e.l ? e.r : e.l;
    c.fillStyle = ink; c.globalAlpha = 0.26 * solid; c.beginPath(); c.moveTo(right[0], right[1]); for (let i = 2; i < right.length; i += 2) c.lineTo(right[i], right[i + 1]); for (let i = right.length - 2; i >= 0; i -= 2) c.lineTo(lerp(right[i], left[i], 0.4), lerp(right[i + 1], left[i + 1], 0.4)); c.closePath(); c.fill();
    for (const [side, other, color, wide] of [[left, right, light.left, 0.085], [right, left, light.right, 0.065]] as const) { c.globalAlpha = 0.85 * light.rim * rim * solid; c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); for (let i = 0; i < side.length; i += 2) { const px = lerp(side[i], other[i], 0.07), py = lerp(side[i + 1], other[i + 1], 0.07); if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); }
    c.globalAlpha = solid;
  };
  const part = (e: Edge, color: string, rim = 1) => { shape(c, e); fill(color); model(e, rim); };
  /* Legs: the one that moves more is in front. */
  for (const l of legs[0].front > legs[1].front ? [legs[1], legs[0]] : [legs[0], legs[1]]) {
    const { s, hx, kx, ky, fx, fy } = l, sway = Math.sin(time * 5 + own + s) * 0.1 * wind, out = s * 0.42;
    c.beginPath(); c.moveTo(fx - out * 0.5, fy + 0.38); c.quadraticCurveTo(fx - out * 0.8, fy - 0.1, fx, fy - 0.16); c.quadraticCurveTo(fx + out * 1.2, fy - 0.04, fx + out * 1.75, fy + 0.26); c.quadraticCurveTo(fx + out * 1.9, fy + 0.4, fx + out * 1.6, fy + 0.4); c.closePath(); fill(w.boot);
    if (concept === "retro") {
      part(ribbon(hx, -0.1, kx, ky, fx + sway, fy + 0.22, [0.6, 0.54, 0.44, 0.6, 0.96]), w.leg);
      c.strokeStyle = paint(w.trim); c.lineWidth = 0.13; c.beginPath(); c.moveTo(hx + s * 0.36, 0.3); c.quadraticCurveTo(kx + s * 0.3, ky, fx + sway + s * 0.62, fy + 0.12); c.stroke();
    } else {
      part(ribbon(hx, -0.1, kx, ky, fx, fy, [0.58, 0.52, 0.35, 0.34, 0.19]), w.leg);
      if (w.from < 1) part(ribbon(hx, -0.1, kx, ky, fx, fy, concept === "rebel" ? [0.6, 0.6, 0.46, 0.44, 0.34] : [0.6, 0.56, 0.4, 0.39, 0.25], w.from), w.over);
      if (concept === "rebel") { c.strokeStyle = paint(w.trim); c.lineWidth = 0.11; for (const k of [0.3, 0.55]) { const px = lerp(kx, fx, k), py = lerp(ky, fy, k); c.beginPath(); c.moveTo(px - 0.4, py); c.lineTo(px + 0.4, py + 0.05); c.stroke(); } }
    }
  }
  const arm = (a: (typeof arms)[number]) => {
    const { sx, sy, ex, ey, wx, wy, q, s } = a, sn = Math.sin(q * RAD), cs = Math.cos(q * RAD), bell = concept === "dreamy", puff = concept === "colorful";
    // Hand first: the sleeve ends over it.
    const tipX = wx + s * sn * 0.62, tipY = wy + cs * 0.62;
    c.beginPath(); c.moveTo(wx - cs * 0.15, wy + s * sn * 0.15); c.quadraticCurveTo(wx + s * sn * 0.3 - cs * 0.26, wy + cs * 0.3 + s * sn * 0.26, tipX, tipY); c.quadraticCurveTo(wx + s * sn * 0.34 + cs * 0.24, wy + cs * 0.34 - s * sn * 0.24, wx + cs * 0.15, wy - s * sn * 0.15); c.closePath(); fill(f.raw.skin);
    c.strokeStyle = ink; c.lineWidth = 0.13 + lw * 2; const thumb = () => { c.beginPath(); c.moveTo(wx + s * sn * 0.14, wy + cs * 0.14); c.lineTo(wx + s * sn * 0.36 + s * cs * 0.24, wy + cs * 0.36 - sn * 0.24); c.stroke(); }; thumb(); c.strokeStyle = paint(f.raw.skin); c.lineWidth = 0.13; thumb();
    part(ribbon(sx, sy, ex, ey, wx, wy, puff ? [0.46, 0.5, 0.44, 0.48, 0.26] : bell ? [0.4, 0.4, 0.3, 0.36, 0.56] : [0.42, 0.37, 0.3, 0.28, 0.23]), sleeve);
    const e = ribbon(sx, sy, ex, ey, wx, wy, puff ? [0.46, 0.5, 0.44, 0.48, 0.27] : bell ? [0.4, 0.4, 0.3, 0.36, 0.58] : [0.42, 0.37, 0.3, 0.29, 0.26], 0.93);
    shape(c, e); c.fillStyle = paint(bell ? "#ffffff" : concept === "rebel" || concept === "elegant" ? w.trim : w.hem); c.fill();
  };
  for (const a of arms) if (!a.up) arm(a);
  /* Waist, then what hangs from it. */
  const wx = chx * 0.4, wy = chy * 0.4, air = Math.sin(time * 4.2 + own * 1.3) * 0.13 * wind - hips * 0.35, open = Math.max(Math.abs(legs[0].kx), Math.abs(legs[1].kx)) * 0.4 + (spin ? 0.8 : 0);
  const torso = () => { c.beginPath(); c.moveTo(chx - 1.2, chy + 0.05); c.quadraticCurveTo(chx, chy - 0.5, chx + 1.2, chy + 0.05); c.quadraticCurveTo(chx + 1.02, chy + 1, wx + 0.76, wy); c.quadraticCurveTo(0.84, -0.5, 1, 0.2); c.lineTo(-1, 0.2); c.quadraticCurveTo(-0.84, -0.5, wx - 0.76, wy); c.quadraticCurveTo(chx - 1.02, chy + 1, chx - 1.2, chy + 0.05); c.closePath(); };
  torso(); fill(jacket);
  model({ l: [chx - 1.12, chy + 0.1, chx - 1.05, chy + 0.5, chx - 0.98, chy + 0.9, lerp(chx - 0.98, wx - 0.76, 0.5), lerp(chy + 0.9, wy, 0.5), wx - 0.76, wy], r: [chx + 1.12, chy + 0.1, chx + 1.05, chy + 0.5, chx + 0.98, chy + 0.9, lerp(chx + 0.98, wx + 0.76, 0.5), lerp(chy + 0.9, wy, 0.5), wx + 0.76, wy] });
  c.strokeStyle = ink; c.lineWidth = lw * 1.1; c.globalAlpha = 0.6 * solid; c.beginPath(); c.moveTo(chx, chy + 0.4); c.quadraticCurveTo(lerp(chx, wx, 0.6), lerp(chy, wy, 0.6), wx, wy); c.stroke(); c.globalAlpha = solid;
  if (w.skirt === "shorts") {
    for (const l of legs) part(ribbon(l.hx * 0.86, -0.35, lerp(l.hx, l.kx, 0.22), l.ky * 0.2, lerp(l.hx, l.kx, 0.44), l.ky * 0.44, [0.6, 0.72, 0.7]), w.main, 0.7);
    // A strap that flies.
    c.strokeStyle = ink; c.lineWidth = 0.17 + lw * 2; const strap = () => { c.beginPath(); c.moveTo(0.72, 0); c.bezierCurveTo(1.5 + air, 0.6, 1.1 + air * 3, 1.7, 1.7 + air * 5, 2.7); c.stroke(); }; strap(); c.strokeStyle = paint(w.trim); c.lineWidth = 0.17; strap();
  } else if (w.skirt !== "none") {
    const rows = w.skirt === "tiers" ? [[2.75, 1.75], [1.95, 1.5], [1.15, 1.2]] : w.skirt === "coat" ? [[2.6, 1.42]] : [[1.75, 1.5]];
    rows.forEach(([len, half], r) => {
      const hw = half + open * (len / 2.6), n = w.skirt === "tiers" ? 5 : 4, dip = w.skirt === "coat" ? 0.1 : 0.24, hem = (i: number) => [-hw + (i / n) * hw * 2 + air, len + Math.sin(time * 4 + own + i * 1.9) * 0.06 * wind - Math.abs(i / n - 0.5) * 0.36] as const;
      const outline = () => { c.beginPath(); c.moveTo(wx - 0.77, wy - 0.02); c.bezierCurveTo(-0.95, 0.05, -hw * 0.9 + air * 0.5, len * 0.55, ...hem(0)); for (let i = 1; i <= n; i++) { const [px, py] = hem(i), [ox, oy] = hem(i - 1); c.quadraticCurveTo((px + ox) / 2, (py + oy) / 2 + dip * 1.6, px, py); } c.bezierCurveTo(hw * 0.9 + air * 0.5, len * 0.55, 0.95, 0.05, wx + 0.77, wy - 0.02); c.closePath(); };
      outline(); fill(r === 1 ? mix(w.main, "#ffffff", 0.35) : w.main);
      // Folds: soft wedges of shadow, not lines.
      c.save(); outline(); c.clip(); c.fillStyle = ink; c.globalAlpha = 0.2 * solid; for (let i = 0; i < n; i++) { const [px, py] = hem(i), [qx] = hem(i + 1); c.beginPath(); c.moveTo(lerp(wx, px, 0.32), lerp(wy, py, 0.3)); c.lineTo(px + (qx - px) * 0.62, py + 0.5); c.lineTo(qx, py + 0.5); c.closePath(); c.fill(); }
      if (w.skirt !== "tiers") { c.globalAlpha = solid; c.strokeStyle = paint(w.hem); c.lineWidth = w.skirt === "coat" ? 0.26 : 0.2; c.beginPath(); c.moveTo(-hw + air, len - 0.5); for (let i = 1; i <= n; i++) { const [px, py] = hem(i), [ox, oy] = hem(i - 1); c.quadraticCurveTo((px + ox) / 2, (py + oy) / 2 + dip * 1.6 - 0.3, px, py - 0.3); } c.stroke(); }
      c.restore();
      for (const [s, color] of [[-1, light.left], [1, light.right]] as const) { const [px, py] = hem(s < 0 ? 0 : n); c.globalAlpha = 0.85 * light.rim * solid; c.strokeStyle = color; c.lineWidth = 0.09; c.beginPath(); c.moveTo(wx + s * 0.72, wy + 0.1); c.bezierCurveTo(s * 0.9, 0.1, s * (hw * 0.9 - 0.05) + air * 0.5, len * 0.55, px - s * 0.06, py); c.stroke(); c.globalAlpha = solid; }
    });
  }
  // Belt.
  c.beginPath(); c.moveTo(wx - 0.78, wy - 0.05); c.quadraticCurveTo(wx, wy + 0.14, wx + 0.78, wy - 0.05); c.lineTo(wx + 0.8, wy + 0.2); c.quadraticCurveTo(wx, wy + 0.4, wx - 0.8, wy + 0.2); c.closePath(); c.fillStyle = paint(concept === "elegant" ? w.hem : w.trim); c.fill();
  c.restore();

  /* Head and shoulders: the illustration. The neck of the drawing and the one of the body are the same point. */
  const faceX = x + hips * u * 0.7 + (chx + Math.sin(tip) * 1.95) * u * flat, faceY = y - down * u + (chy - Math.cos(tip) * 1.95) * u;
  stamp(c, f, { x: faceX, y: faceY, u, rot: tip * 0.7 * (flat < 0 ? -1 : 1), flip: flat < 0, sx: Math.max(0.5, Math.abs(flat)), sy: 1, sway: 0, tilt: head * 0.012, nod: 0, wind: 0.012 * wind, time: time + own }, 0, 7, clamp(f.chin + (f.chin - f.fy) * 1.4));
  c.save(); c.translate(x + hips * u * 0.7, y - down * u); c.scale(u * flat, u); c.lineJoin = "round"; c.lineCap = "round";
  for (const a of arms) if (a.up) arm(a);
  c.restore();
}
export const turned = (spin: number) => Math.cos(spin * Math.PI * 2) < -0.15;
