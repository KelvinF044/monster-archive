import type { Concept } from "../../debut.ts";
import type { LedState } from "./led.ts";
import { mix, rgba } from "./palette.ts";
import { hornStar, type Sprite } from "./sprites.ts";

/**
 * The LED wall of each concept (Fase 2): arches and crystal for the elegant one, broken glass for the rebel one, pop
 * tiles for the colourful one, a striped sun and a dance floor for the retro one, clouds and constellations for the
 * dreamy one. Same rules as led.ts: small canvas, no filter, nothing new in a frame.
 */
type Ctx = CanvasRenderingContext2D;
type Tools = {
  x: Ctx; wall: Sprite; w: number; h: number; cx: number; cy: number; big: number; low: number; colors: readonly [string, string, string, string, string];
  sun: Sprite; halo: Sprite; cool: Sprite; moon: Sprite; stars: readonly (readonly [number, number, number, number])[]; bars: readonly (readonly [number, number])[];
  stamp: (s: Sprite, px: number, py: number, size: number, alpha: number) => void;
  line: (color: string, width: number, alpha: number) => void;
};
const TAU = Math.PI * 2;
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const loop = (v: number, n: number) => ((v % n) + n) % n;
const hash = (q: number) => { const v = Math.sin(q * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };

export function conceptWall(concept: Concept, tools: Tools): (s: LedState, power: number, pulse: number) => void {
  const { x, wall, w, h, cx, cy, big, low, sun, halo, cool, moon, stars, stamp, line } = tools, [ink, deep, mid, bright, light] = tools.colors;
  const reset = () => { x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; };

  /* Arches of light that come towards us, and a crystal that turns in the last one. */
  function elegant(s: LedState, power: number, pulse: number) {
    x.globalCompositeOperation = "lighter";
    stamp(sun, cx, h * 0.62, big * 1.1, 0.24 + 0.16 * power);
    const arch = (k: number) => {
      const aw = w * (0.07 + k * k * 0.62), top = h * (0.5 - k * k * 0.62), foot = h * (0.74 + k * 0.4);
      x.beginPath(); x.moveTo(cx - aw, foot); x.lineTo(cx - aw, top + aw * 0.6); x.quadraticCurveTo(cx - aw, top - aw * 0.12, cx, top - aw * 0.34); x.quadraticCurveTo(cx + aw, top - aw * 0.12, cx + aw, top + aw * 0.6); x.lineTo(cx + aw, foot);
    };
    for (let i = 0; i < 7; i++) {
      const k = loop(s.b * 0.07 + i, 7) / 7;
      arch(k); line(i % 2 ? light : bright, 1 + k * 4.5, Math.min(1, k * 4) * (1 - k * 0.4) * (0.3 + power * 0.5)); x.stroke();
      line(mid, 6 + k * 16, Math.min(1, k * 4) * 0.13 * power); x.stroke();
    }
    // Threads of crystal that fall from the ceiling.
    for (let i = 0; i < 23; i++) {
      const px = ((i + 0.5) / 23) * w, near = Math.abs(i - 11) / 11, len = h * (0.16 + 0.3 * near + 0.05 * Math.sin(s.t * 0.7 + i * 1.3));
      line(bright, 0.8, 0.2 + 0.25 * power); x.beginPath(); x.moveTo(px, 0); x.lineTo(px, len); x.stroke();
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(s.t * 1.1 + i * 2.1)), z = 1.6 + tw * (1.6 + pulse);
      x.fillStyle = light; x.globalAlpha = tw; x.beginPath(); x.moveTo(px, len - z * 2); x.lineTo(px + z, len); x.lineTo(px, len + z * 2); x.lineTo(px - z, len); x.fill();
    }
    if (power > 0.6) {
      const r = low * (0.17 + 0.012 * pulse), n = 8, turn = s.b * 0.12;
      stamp(cool, cx, cy, r * 5.4, 0.5 + 0.2 * pulse);
      for (let i = 0; i < n; i++) {
        const a = turn + (i / n) * TAU, b = a + TAU / n, ax = Math.cos(a) * r, bx = Math.cos(b) * r, face = 0.25 + 0.5 * Math.abs(Math.sin(a * 2));
        x.fillStyle = i % 2 ? light : bright; x.globalAlpha = face * 0.6;
        x.beginPath(); x.moveTo(cx, cy - r * 1.25); x.lineTo(cx + ax, cy - r * 0.35); x.lineTo(cx + bx, cy - r * 0.35); x.fill();
        x.globalAlpha = face * 0.42; x.beginPath(); x.moveTo(cx, cy + r * 1.7); x.lineTo(cx + ax, cy - r * 0.35); x.lineTo(cx + bx, cy - r * 0.35); x.fill();
      }
      line("#ffffff", 1.2, 0.8); x.beginPath(); x.moveTo(cx - r, cy - r * 0.35); x.lineTo(cx, cy - r * 1.25); x.lineTo(cx + r, cy - r * 0.35); x.lineTo(cx, cy + r * 1.7); x.closePath(); x.moveTo(cx - r, cy - r * 0.35); x.lineTo(cx + r, cy - r * 0.35); x.stroke();
    }
    reset();
  }

  /* Glass that breaks on the first beat of the bar, red cuts and a picture that jumps. */
  const shards = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * TAU + hash(i) * 0.2, r: 0.2 + hash(i + 40) * 0.75, s: 0.05 + hash(i + 80) * 0.13, t: hash(i + 120) * 3 }));
  function rebel(s: LedState, power: number, pulse: number) {
    x.save(); x.translate(cx, cy); x.rotate(-0.42);
    for (let i = -5; i < 6; i++) {
      const go = loop(s.b * 0.25 + i * 1.7, 11) - 5.5;
      x.fillStyle = i % 3 ? mid : light; x.globalAlpha = (i % 3 ? 0.36 : 0.5) * (0.3 + power * 0.7);
      x.beginPath(); x.moveTo(-big, go * h * 0.2); x.lineTo(big, go * h * 0.2 - h * 0.02); x.lineTo(big, go * h * 0.2 + h * (i % 3 ? 0.05 : 0.008)); x.closePath(); x.fill();
    }
    x.restore();
    const kick = s.calm ? 0.2 : Math.exp(-1.7 * loop(s.b, 4)), open = 0.75 + kick * 0.22 + power * 0.1;
    for (let i = 0; i < shards.length; i++) {
      const p = shards[i], d = p.r * big * 0.62 * open, a = p.a + Math.sin(s.t * 0.12 + i) * 0.05, z = p.s * big * (0.7 + power * 0.5), px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.8, turn = p.t + s.t * 0.09 * (i % 2 ? 1 : -1);
      x.beginPath();
      for (let k = 0; k < 3; k++) { const q = turn + k * 2.1 + (k === 1 ? 0.5 : 0), rr = z * (k ? 0.75 : 1.4); if (k) x.lineTo(px + Math.cos(q) * rr, py + Math.sin(q) * rr); else x.moveTo(px + Math.cos(q) * rr, py + Math.sin(q) * rr); }
      x.closePath(); x.fillStyle = i % 4 === 0 ? bright : i % 3 ? deep : ink; x.globalAlpha = i % 4 === 0 ? 0.55 + 0.35 * kick : 0.8; x.fill(); line(i % 2 ? light : bright, 1, 0.35 + 0.5 * kick); x.stroke();
    }
    if (power > 0.3) {
      const size = low * (0.24 + 0.1 * power + 0.02 * pulse), a = -0.12 + Math.sin(s.b * Math.PI * 0.25) * 0.05;
      x.lineJoin = "miter"; hornStar(x, cx, cy + size * 0.06, size, a); x.fillStyle = ink; x.globalAlpha = 0.9; x.fill(); line(mid, size * 0.14, 1); x.stroke(); line(light, size * 0.035, 1); x.stroke();
      // Two scratches over it.
      for (let i = 0; i < 3; i++) { line(light, size * (0.05 - i * 0.012), 0.9); x.beginPath(); x.moveTo(cx - size * (1.5 - i * 0.2), cy + size * (0.85 + i * 0.22)); x.lineTo(cx + size * (1.4 - i * 0.1), cy - size * (0.75 - i * 0.24)); x.stroke(); }
    }
    reset();
    // The picture jumps sideways in slices, on the beat.
    if (!s.calm && power > 0.55 && pulse > 0.3) for (let i = 0; i < 4; i++) {
      const y = Math.floor(hash(Math.floor(s.b) * 5 + i) * h * 0.9), t = Math.max(2, h * (0.02 + 0.05 * hash(Math.floor(s.b) * 7 + i))), go = (hash(Math.floor(s.b) * 3 + i) - 0.5) * w * 0.16 * pulse;
      x.drawImage(wall, 0, y, w, t, go, y, w, t);
    }
  }

  /* A wall of tiles: each beat some of them turn into another shape. */
  const COLS = w > h ? 8 : 5, side = w / COLS, ROWS = Math.ceil(h / side), POP = ["#ff4d93", "#ffd02e", "#2bb0f7", "#5fe08a", "#9a6bff", "#ff8a3a"];
  const shape = (n: number, r: number) => {
    x.beginPath();
    if (n === 0) x.arc(0, 0, r, 0, TAU);
    else if (n === 1) { hornStar(x, 0, r * 0.1, r * 1.1, 0); }
    else if (n === 2) { x.moveTo(0, r * 0.95); x.bezierCurveTo(-r * 1.7, -r * 0.1, -r * 0.8, -r * 1.3, 0, -r * 0.45); x.bezierCurveTo(r * 0.8, -r * 1.3, r * 1.7, -r * 0.1, 0, r * 0.95); }
    else if (n === 3) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; x.moveTo(Math.cos(a) * r * 0.58 + r * 0.46, Math.sin(a) * r * 0.58); x.arc(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.46, 0, TAU); } }
    else { x.moveTo(-r * 0.2, -r); x.lineTo(r * 0.65, -r); x.lineTo(r * 0.12, -r * 0.2); x.lineTo(r * 0.7, -r * 0.2); x.lineTo(-r * 0.4, r); x.lineTo(-r * 0.05, r * 0.05); x.lineTo(-r * 0.62, r * 0.05); x.closePath(); }
  };
  function colorful(s: LedState, power: number, pulse: number) {
    const beat = Math.floor(s.b);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const id = i + j * COLS, turn = Math.floor((beat + id * 3) / 4), fresh = (beat + id * 3) % 4 === 0 && !s.calm ? ease((s.b - beat) * 2.4) : 1;
      const a = POP[Math.floor(hash(id + turn * 17) * 6)], b = POP[Math.floor(hash(id * 3 + turn * 29) * 6)];
      x.save(); x.translate((i + 0.5) * side, (j + 0.5) * side); x.scale(fresh < 0.5 ? 1 - fresh * 2 + 0.02 : fresh * 2 - 1, 1);
      x.fillStyle = a; x.globalAlpha = 0.34 + 0.5 * power; x.fillRect(-side / 2, -side / 2, side, side);
      x.fillStyle = b === a ? light : b; x.globalAlpha = 0.6 + 0.4 * power; shape(Math.floor(hash(id * 7 + turn) * 5), side * (0.3 + 0.03 * pulse)); x.fill();
      x.restore();
    }
    reset();
    line(ink, 2, 0.35); x.beginPath(); for (let i = 1; i < COLS; i++) { x.moveTo(i * side, 0); x.lineTo(i * side, h); } for (let j = 1; j < ROWS; j++) { x.moveTo(0, j * side); x.lineTo(w, j * side); } x.stroke();
    if (power > 0.7) {
      // The chorus throws everything open from the middle.
      const r = low * (0.42 + 0.03 * pulse);
      reset(); x.save(); x.beginPath(); x.arc(cx, cy, r * 1.32, 0, TAU); x.fillStyle = "#fffbe6"; x.fill(); x.clip(); for (let i = 3; i > 0; i--) { x.beginPath(); x.arc(cx, cy, r * (0.36 * i + 0.12 * loop(s.b * 0.5, 1)), 0, TAU); line(i % 2 ? "#ff4d93" : "#2bb0f7", r * 0.13, 1); x.stroke(); } x.restore();
      hornStar(x, cx, cy + r * 0.05, r * 0.86, Math.sin(s.b * Math.PI * 0.25) * 0.12); x.lineJoin = "round"; line(ink, r * 0.13, 1); x.stroke(); x.fillStyle = "#ffd02e"; x.fill();
      hornStar(x, cx, cy + r * 0.05, r * 0.5, Math.sin(s.b * Math.PI * 0.25) * 0.12); x.fillStyle = "#2bb0f7"; x.fill();
    }
    reset();
  }

  /* The sun of an old poster, rainbow arcs, a mirror ball and a dance floor. */
  const STRIPES = ["#a8243f", "#de5230", "#ff8a2b", "#ffc24a", "#ffecc8"];
  function retro(s: LedState, power: number, pulse: number) {
    const floorY = h * 0.72;
    for (let i = 0; i < 5; i++) {
      const go = loop(s.b * 0.05 + i, 5) / 5;
      x.fillStyle = STRIPES[i]; x.globalAlpha = 0.2 + 0.16 * power; x.fillRect(0, go * floorY, w, floorY * 0.07);
    }
    const r = low * (0.36 + 0.05 * power);
    for (let i = 0; i < 5; i++) { line(STRIPES[i], low * 0.052, 0.45 + 0.5 * power); x.beginPath(); x.arc(cx, floorY, r * 0.62 + (5 - i) * low * 0.055 + (s.calm ? 0 : Math.sin(s.b * Math.PI * 0.5 - i * 0.7) * low * 0.012), Math.PI, TAU); x.stroke(); }
    x.globalCompositeOperation = "lighter"; stamp(sun, cx, floorY - r * 0.3, r * 4, 0.4 + 0.2 * pulse); reset();
    // The sun, cut in slices that go down.
    x.save(); x.beginPath(); x.arc(cx, floorY, r * 0.66, Math.PI, TAU); x.clip(); x.fillStyle = "#ffe7a6"; x.fillRect(cx - r, floorY - r, r * 2, r); x.fillStyle = "#ff8a2b"; x.globalAlpha = 0.85;
    for (let i = 0; i < 6; i++) { const k = loop(s.b * 0.12 + i, 6) / 6; x.fillRect(cx - r, floorY - r * 0.66 * (1 - k), r * 2, r * 0.02 + k * r * 0.075); }
    x.restore(); reset();
    x.fillStyle = ink; x.fillRect(0, floorY, w, h - floorY);
    // The floor: tiles that light up in a wave.
    const n = 10;
    for (let j = 0; j < 4; j++) for (let i = -n; i < n; i++) {
      const y0 = floorY + (h - floorY) * (j / 4) ** 1.5, y1 = floorY + (h - floorY) * ((j + 1) / 4) ** 1.5, k0 = 0.35 + (j / 4) * 0.9, k1 = 0.35 + ((j + 1) / 4) * 0.9, tw = w * 0.105;
      const on = 0.5 + 0.5 * Math.sin(s.b * Math.PI * 0.5 - (Math.abs(i + 0.5) + j) * 0.9);
      x.fillStyle = STRIPES[(((i * 2 + j * 3) % 5) + 5) % 5]; x.globalAlpha = (0.16 + 0.75 * on * on) * (0.35 + power * 0.65);
      x.beginPath(); x.moveTo(cx + i * tw * k0 + 1, y0 + 1); x.lineTo(cx + (i + 1) * tw * k0 - 1, y0 + 1); x.lineTo(cx + (i + 1) * tw * k1 - 1, y1 - 1); x.lineTo(cx + i * tw * k1 + 1, y1 - 1); x.fill();
    }
    reset();
    if (power > 0.3) {
      const br = low * 0.11, by = h * 0.17;
      line(light, 1.5, 0.8); x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, by - br); x.stroke();
      x.globalAlpha = 1; x.fillStyle = mix(deep, ink, 0.3); x.beginPath(); x.arc(cx, by, br, 0, TAU); x.fill();
      for (let j = 0; j < 7; j++) { const v = (j + 0.5) / 7 * 2 - 1, half = Math.sqrt(1 - v * v); for (let i = 0; i < 9; i++) { const u = ((i + 0.5 + loop(s.b * 0.25, 1)) / 9) * 2 - 1; if (Math.abs(u) > 1) continue; const px = Math.sin(u * 1.5) * half; x.fillStyle = (i + j + beatOf(s)) % 4 ? bright : light; x.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(i * 1.9 + j * 2.7 + s.b * 0.6)); x.fillRect(cx + px * br - br * 0.09, by + v * br - br * 0.11, br * 0.17 * Math.max(0.35, 1 - Math.abs(px)), br * 0.2); } }
      // Its light runs over the wall.
      x.globalCompositeOperation = "lighter"; x.fillStyle = light;
      for (let i = 0; i < 34; i++) { const a = hash(i) * TAU + s.b * 0.07, d = (0.2 + hash(i + 50) * 0.9) * big * 0.62; x.globalAlpha = (0.12 + 0.3 * hash(i + 90)) * power * (0.7 + 0.3 * pulse); x.beginPath(); x.ellipse(cx + Math.cos(a) * d, by + Math.abs(Math.sin(a)) * d * 0.9, 2.6, 1.7, a, 0, TAU); x.fill(); }
    }
    reset();
  }
  const beatOf = (s: LedState) => Math.floor(s.b * 2);

  /* Clouds under a crescent, and constellations that draw themselves. */
  const SKY = Array.from({ length: 4 }, (_, c) => Array.from({ length: 5 }, (_, i) => [(0.06 + c * 0.25 + hash(c * 9 + i) * 0.16) * w, (0.08 + hash(c * 5 + i + 30) * 0.4) * h] as const));
  const cloud = (px: number, py: number, z: number) => { x.beginPath(); x.moveTo(px - z * 1.5, py); x.arc(px - z * 0.9, py - z * 0.12, z * 0.5, Math.PI * 0.9, Math.PI * 1.6); x.arc(px - z * 0.2, py - z * 0.42, z * 0.66, Math.PI * 1.1, Math.PI * 1.85); x.arc(px + z * 0.65, py - z * 0.2, z * 0.52, Math.PI * 1.3, Math.PI * 2); x.arc(px + z * 1.2, py - z * 0.02, z * 0.34, Math.PI * 1.4, Math.PI * 2.2); x.lineTo(px - z * 1.5, py); };
  function dreamy(s: LedState, power: number, pulse: number) {
    for (const [px, py, sz, ph] of stars) { x.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(s.t * 0.8 + ph)); x.fillStyle = light; x.fillRect(px, py, sz * 1.3, sz * 1.3); }
    x.globalCompositeOperation = "lighter"; stamp(halo, w * 0.2, h * 0.3, big * 0.9, 0.35); stamp(sun, cx, h * 0.4, big * 0.9, 0.3 + 0.2 * power);
    SKY.forEach((dots, c) => {
      const k = ease(loop(s.b / 8 + c * 0.7, 3)) * dots.length;
      line(bright, 1, 0.55 * power + 0.15); x.beginPath(); dots.forEach(([px, py], i) => { if (i > k) return; if (i) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke();
      dots.forEach(([px, py], i) => stamp(cool, px, py, low * (i < k ? 0.1 : 0.05), i < k ? 0.9 : 0.4));
    });
    reset();
    const mr = low * (0.17 + 0.06 * power), my = h * 0.36 + (s.calm ? 0 : Math.sin(s.t * 0.5) * h * 0.012);
    x.globalCompositeOperation = "lighter"; stamp(sun, cx, my, mr * 5.6, 0.5 + 0.15 * pulse); reset();
    // A crescent: the moon without a bite.
    x.save(); x.beginPath(); x.arc(cx, my, mr, 0, TAU); x.arc(cx + mr * 0.46, my - mr * 0.2, mr * 0.82, 0, TAU, true); x.clip("evenodd"); x.drawImage(moon, cx - mr, my - mr, mr * 2, mr * 2); x.restore();
    x.fillStyle = rgba(deep, 0.92); x.beginPath(); x.arc(cx + mr * 0.46, my - mr * 0.2, mr * 0.8, 0, TAU); x.globalAlpha = 0.25; x.fill(); x.globalAlpha = 1;
    // A shooting star at the start of each second bar.
    const go = loop(s.b, 8) / 1.6;
    if (go < 1 && !s.calm) { const sx = w * (0.1 + 0.75 * go), sy = h * (0.08 + 0.26 * go); line(light, 2, 1 - go); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - w * 0.13, sy - h * 0.045); x.stroke(); stamp(cool, sx, sy, low * 0.14, 1 - go); }
    for (let j = 0; j < 3; j++) {
      x.fillStyle = [mix(mid, deep, 0.4), mix(mid, bright, 0.3), mix(bright, "#ffd0ec", 0.45)][j]; x.globalAlpha = 0.55 + j * 0.16;
      const z = h * (0.13 + j * 0.035), base = h * (0.8 + j * 0.115), step = z * 2.5, off = loop(s.t * (3 + j * 3) * (j % 2 ? -1 : 1), step);
      for (let px = -step + off; px < w + step; px += step) { cloud(px, base + Math.sin(px * 0.02 + j) * h * 0.012, z); x.fill(); }
      x.fillRect(0, base - 1, w, h);
    }
    reset();
  }
  return { elegant, rebel, colorful, retro, dreamy }[concept];
}
