import type { Judgement, Lane, NoteFrame, NoteKind } from "../contract.ts";
import { mix, rgba } from "./palette.ts";
import { canvas, flare, glow, hornStar, shelve, type Sprite } from "./sprites.ts";

/**
 * How the notes look. Read at a glance, also without telling colours apart:
 *   - the kind is the outline: round = tap, square with a tail = hold, our horned star = killing part;
 *   - the lane is the mark inside: arrow to the left, diamond, arrow to the right (and the place on screen).
 * Every note has a dark rim, so it stays readable over any light of the stage. The bodies are painted once
 * per size and stamped.
 */
export const LANE_COLORS: [string, string, string] = ["#b394ff", "#ff3d95", "#35d0ff"];
const GOLD = "#ffd76a", DARK = "#0a0518";
const TAU = Math.PI * 2;
type Ctx = CanvasRenderingContext2D;

/** The mark of each lane, in a circle of radius 1. */
function mark(x: Ctx, lane: Lane, r: number) {
  if (lane === 1) { x.moveTo(0, -r); x.lineTo(r * 0.86, 0); x.lineTo(0, r); x.lineTo(-r * 0.86, 0); x.closePath(); return; }
  const s = lane === 0 ? -1 : 1;
  x.moveTo(s * r, 0); x.lineTo(-s * r * 0.55, -r * 0.92); x.lineTo(-s * r * 0.2, 0); x.lineTo(-s * r * 0.55, r * 0.92); x.closePath();
}
function outline(x: Ctx, kind: NoteKind, r: number) {
  if (kind === "star") hornStar(x, 0, r * 0.08, r * 1.12);
  else { x.beginPath(); if (kind === "hold") x.roundRect(-r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.5); else x.arc(0, 0, r, 0, TAU); }
}

const cache = new Map<number, Sprite>();
const KINDS: NoteKind[] = ["tap", "hold", "star"];
function body(kind: NoteKind, lane: Lane, r: number): Sprite {
  const size = Math.max(4, Math.round(r / 2) * 2);
  const key = KINDS.indexOf(kind) * 10000 + lane * 3000 + size;
  const known = cache.get(key);
  if (known) return known;
  const done = shelve(null);
  const [c, x] = canvas(size * 4.4, size * 4.4);
  const color = kind === "star" ? GOLD : LANE_COLORS[lane];
  x.translate(c.width / 2, c.height / 2);
  x.globalAlpha = kind === "star" ? 0.9 : 0.62;
  x.drawImage(glow(color, 96, 0), -size * 2.2, -size * 2.2, size * 4.4, size * 4.4);
  x.globalAlpha = 1; x.lineJoin = "round";
  outline(x, kind, size); x.strokeStyle = DARK; x.lineWidth = size * 0.42; x.stroke();
  const g = x.createLinearGradient(0, -size, 0, size);
  g.addColorStop(0, mix(color, "#ffffff", 0.55)); g.addColorStop(0.45, color); g.addColorStop(1, mix(color, DARK, 0.34));
  outline(x, kind, size); x.fillStyle = g; x.fill();
  outline(x, kind, size * 0.93); x.strokeStyle = kind === "star" ? LANE_COLORS[lane] : "#ffffff"; x.lineWidth = size * (kind === "star" ? 0.16 : 0.12); x.stroke();
  // Shine on the upper half.
  x.save(); outline(x, kind, size * 0.86); x.clip();
  x.fillStyle = "rgba(255,255,255,0.3)"; x.beginPath(); x.ellipse(0, -size * 0.72, size * 1.05, size * 0.56, 0, 0, TAU); x.fill();
  x.restore();
  x.beginPath(); mark(x, lane, size * (kind === "star" ? 0.34 : 0.46));
  x.strokeStyle = rgba(DARK, 0.85); x.lineWidth = size * 0.2; x.stroke(); x.fillStyle = "#ffffff"; x.fill();
  done();
  if (cache.size > 240) cache.clear();
  cache.set(key, c);
  return c;
}

let shared: { glows: Sprite[]; flares: Sprite[]; gold: Sprite } | null = null;
const stamps = () => {
  if (shared) return shared;
  const done = shelve(null);
  shared = { glows: LANE_COLORS.map((c) => glow(c, 128, 0.35)), flares: LANE_COLORS.map((c) => flare(c, 96)), gold: flare(GOLD, 96) };
  done();
  return shared;
};
/** The graphics card restarted and took the painted notes with it: the next frame paints them again. */
export function repaintNotes() { cache.clear(); shared = null; }

export function drawNote(x: Ctx, n: NoteFrame) {
  const s = stamps(), color = LANE_COLORS[n.lane];
  const seen = Math.min(1, Math.max(0, n.progress / 0.07)) * (n.progress > 1.04 && !n.held ? Math.max(0.25, 1 - (n.progress - 1.04) * 5) : 1);
  if (seen <= 0) return;
  const before = x.globalAlpha;
  if (n.tail) {
    const dx = n.tail.x - n.x, dy = n.tail.y - n.y, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w0 = n.r * 0.62, w1 = n.r * 0.5;
    const ribbon = (k: number) => {
      x.beginPath(); x.moveTo(n.x + nx * w0 * k, n.y + ny * w0 * k); x.lineTo(n.tail!.x + nx * w1 * k, n.tail!.y + ny * w1 * k);
      x.arc(n.tail!.x, n.tail!.y, w1 * k, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); x.lineTo(n.x - nx * w0 * k, n.y - ny * w0 * k); x.closePath();
    };
    x.globalAlpha = before * seen;
    ribbon(1.28); x.fillStyle = "rgba(10,5,24,0.7)"; x.fill();
    ribbon(1); x.globalAlpha = before * seen * (n.held ? 0.95 : 0.6); x.fillStyle = color; x.fill();
    ribbon(0.42); x.globalAlpha = before * seen * (n.held ? 0.95 : 0.5); x.fillStyle = "#ffffff"; x.fill();
    // Light running along the tail towards the ring.
    x.globalCompositeOperation = "lighter";
    const gap = n.r * 2.2, off = gap - ((n.time * (n.held ? 5 : 2.4) * n.r) % gap);
    for (let d = off; d < len; d += gap) {
      const k = d / len, z = n.r * (n.held ? 2.5 : 1.7);
      x.globalAlpha = before * seen * (n.held ? 0.9 : 0.45);
      x.drawImage(s.glows[n.lane], n.x + dx * k - z / 2, n.y + dy * k - z / 2, z, z);
    }
    if (n.held) { const z = n.r * (4.6 + 0.6 * Math.sin(n.time * 18)); x.globalAlpha = before * 0.9; x.drawImage(s.glows[n.lane], n.x - z / 2, n.y - z / 2, z, z); }
    x.globalCompositeOperation = "source-over";
  }
  const pic = body(n.kind, n.lane, n.r), z = n.r * 4.4 * (n.kind === "star" ? 1.06 + 0.05 * Math.sin(n.time * 7) : 1);
  if (n.kind === "star") {
    // The star of the killing part shines on its own.
    const f = n.r * 5.4; x.globalCompositeOperation = "lighter"; x.globalAlpha = before * seen * (0.5 + 0.22 * Math.sin(n.time * 7));
    x.translate(n.x, n.y); x.rotate(n.time * 0.9); x.drawImage(s.gold, -f / 2, -f / 2, f, f); x.rotate(-n.time * 0.9); x.translate(-n.x, -n.y);
    x.globalCompositeOperation = "source-over";
  }
  x.globalAlpha = before * seen;
  x.drawImage(pic, n.x - z / 2, n.y - z / 2, z, z);
  x.globalAlpha = before;
}

/** The hit ring of a lane. `press` 0..1 while the lane is pressed; `beatPulse` 0..1, 1 on the beat. */
export function drawRing(x: Ctx, lane: Lane, px: number, py: number, r: number, press: number, beatPulse: number) {
  const s = stamps(), color = LANE_COLORS[lane], before = x.globalAlpha;
  const q = r * (1 - press * 0.07 + beatPulse * 0.035);
  // A dark plate keeps the ring readable over any light.
  x.fillStyle = "rgba(8,4,20,0.62)"; x.beginPath(); x.arc(px, py, q * 1.16, 0, TAU); x.fill();
  x.globalCompositeOperation = "lighter";
  x.globalAlpha = before * (0.26 + 0.3 * beatPulse + 0.6 * press);
  const z = r * (3.6 + press * 0.7); x.drawImage(s.glows[lane], px - z / 2, py - z / 2, z, z);
  x.globalCompositeOperation = "source-over";
  // Ripple that leaves the ring on each beat.
  x.globalAlpha = before * 0.5 * beatPulse; x.strokeStyle = color; x.lineWidth = r * 0.07;
  x.beginPath(); x.arc(px, py, r * (1.18 + 0.34 * (1 - beatPulse)), 0, TAU); x.stroke();
  x.globalAlpha = before;
  x.lineWidth = r * (0.3 + press * 0.06); x.strokeStyle = DARK; x.beginPath(); x.arc(px, py, q, 0, TAU); x.stroke();
  x.lineWidth = r * (0.17 + press * 0.07); x.strokeStyle = color; x.beginPath(); x.arc(px, py, q, 0, TAU); x.stroke();
  x.lineWidth = r * 0.045; x.strokeStyle = "rgba(255,255,255,0.92)"; x.beginPath(); x.arc(px, py, q * 1.03, 0, TAU); x.stroke();
  // Four notches and the mark of the lane.
  x.lineWidth = r * 0.09; x.beginPath();
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), n = Math.sin(a); x.moveTo(px + c * q * 1.12, py + n * q * 1.12); x.lineTo(px + c * q * 1.24, py + n * q * 1.24); }
  x.stroke();
  x.translate(px, py); x.beginPath(); mark(x, lane, r * 0.36);
  x.globalAlpha = before * (0.42 + 0.2 * beatPulse + 0.38 * press); x.fillStyle = press > 0.3 ? "#ffffff" : color; x.fill();
  x.translate(-px, -py); x.globalAlpha = before;
}

/** Burst on a hit; `age` 0..1. Perfect: white flash, rays and flying stars. Good: a clean ring. Miss: the ring sinks, grey. */
export function drawBurst(x: Ctx, lane: Lane, px: number, py: number, r: number, age: number, judgement: Judgement) {
  if (age < 0 || age >= 1) return;
  const s = stamps(), color = LANE_COLORS[lane], before = x.globalAlpha, out = 1 - (1 - age) * (1 - age) * (1 - age), fade = 1 - age;
  if (judgement === "miss") {
    x.globalAlpha = before * fade * 0.8; x.strokeStyle = "#8f89a6"; x.lineWidth = r * 0.12;
    const y = py + r * 0.5 * age, k = r * 0.34;
    x.beginPath(); x.moveTo(px - k, y - k); x.lineTo(px + k, y + k); x.moveTo(px + k, y - k); x.lineTo(px - k, y + k); x.stroke();
    x.globalAlpha = before; return;
  }
  const perfect = judgement === "perfect";
  x.globalCompositeOperation = "lighter";
  const g = r * (perfect ? 5.6 : 3.8) * (0.7 + 0.5 * out);
  x.globalAlpha = before * fade * fade * (perfect ? 1 : 0.7); x.drawImage(s.glows[lane], px - g / 2, py - g / 2, g, g);
  if (perfect) {
    const f = r * 6.4 * (0.5 + 0.6 * out);
    x.globalAlpha = before * Math.pow(fade, 3); x.drawImage(s.flares[lane], px - f / 2, py - f / 2, f, f);
  }
  x.globalAlpha = before * fade; x.strokeStyle = color; x.lineWidth = r * 0.26 * fade;
  x.beginPath(); x.arc(px, py, r * (1 + out * (perfect ? 1.35 : 0.8)), 0, TAU); x.stroke();
  if (perfect) {
    x.strokeStyle = "#ffffff"; x.lineWidth = r * 0.12 * fade; x.beginPath(); x.arc(px, py, r * (1 + out * 0.75), 0, TAU); x.stroke();
    x.lineWidth = r * 0.09 * fade; x.lineCap = "round"; x.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + lane, c = Math.cos(a), n = Math.sin(a), l = i % 2 ? 0.55 : 0.85; x.moveTo(px + c * r * (1.25 + out * 1.1), py + n * r * (1.25 + out * 1.1)); x.lineTo(px + c * r * (1.25 + out * 1.1 + l * fade), py + n * r * (1.25 + out * 1.1 + l * fade)); }
    x.stroke();
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.52, d = r * (1 + out * 2.5), z = r * 1.15 * fade; x.globalAlpha = before * fade; x.drawImage(i % 2 ? s.gold : s.flares[lane], px + Math.cos(a) * d - z / 2, py + Math.sin(a) * d + age * age * r * 1.5 - z / 2, z, z); }
  }
  x.globalAlpha = before; x.globalCompositeOperation = "source-over";
}
