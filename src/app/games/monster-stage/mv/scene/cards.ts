import type { Concept } from "../../debut.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { glow, hornStar, type Sprite } from "../../stage/scene/sprites.ts";
import { FILM_LOOK, hash, loop, out3, TAU } from "./look.ts";

/** Graphic pictures behind a close-up, one for each concept: when the song is at its loudest, the place gives way to pure colour. */
type Ctx = CanvasRenderingContext2D;
export type CardKit = { sun: Sprite; pale: Sprite };
export const buildCards = (concept: Concept): CardKit => ({ sun: glow(FILM_LOOK[concept].hot, 128), pale: glow(FILM_LOOK[concept].pale, 128, 0.5) });

export function drawCard(x: Ctx, kit: CardKit, concept: Concept, W: number, H: number, b: number, pulse: number, seed: number) {
  const p = FILM_LOOK[concept], S = Math.hypot(W, H), U = Math.min(W, H), cx = W / 2, cy = H * 0.46, beat = Math.floor(b);
  x.save();
  if (concept === "elegant") {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a1230"); g.addColorStop(0.6, "#2c4482"); g.addColorStop(1, "#93b0e6"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.55 + 0.2 * pulse; x.drawImage(kit.pale, cx - U * 0.95, cy - U * 0.95, U * 1.9, U * 1.9); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    x.fillStyle = "#eef4ff"; x.beginPath(); x.arc(cx, cy, U * 0.42, 0, TAU); x.fill(); x.fillStyle = "rgba(150,176,226,0.4)"; for (const [a, r, q] of [[0.6, 0.2, 0.09], [2.4, 0.26, 0.06], [4, 0.18, 0.12]]) { x.beginPath(); x.arc(cx + Math.cos(a) * U * r, cy + Math.sin(a) * U * r, U * q, 0, TAU); x.fill(); }
    x.strokeStyle = "#dfe9fb"; for (let i = 0; i < 9; i++) { const r = U * (0.46 + i * 0.11 + loop(b * 0.02, 0.11)); x.globalAlpha = 0.65 - i * 0.06; x.lineWidth = i % 3 ? 1 : 3; x.beginPath(); x.arc(cx, cy, r, b * 0.05 * (i % 2 ? 1 : -1) + i, b * 0.05 * (i % 2 ? 1 : -1) + i + TAU * 0.82); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { const z = U * 0.012 * (0.3 + 0.7 * Math.abs(Math.sin(b * 0.9 + i * 2.1))), px = hash(i, seed) * W, py = hash(i, seed + 3) * H; x.beginPath(); x.moveTo(px, py - z * 2.4); x.lineTo(px + z * 0.6, py); x.lineTo(px, py + z * 2.4); x.lineTo(px - z * 0.6, py); x.fill(); }
  } else if (concept === "rebel") {
    const flip = beat % 4 === 3, a = flip ? "#f3e6e2" : "#e0142a", c = flip ? "#e0142a" : "#12070b"; x.fillStyle = a; x.fillRect(0, 0, W, H); x.fillStyle = c;
    // Slashes in one direction that jump on the beat. Never rays around a centre in red and white: in Korea that picture is the Rising Sun flag.
    const jump = beat * 0.37 + out3((b - beat) * 3) * 0.37; x.save(); x.translate(cx, cy); x.rotate(-0.62); x.beginPath(); for (let i = 0; i < 9; i++) { const y = (loop(i + jump, 9) - 4.5) * S * 0.15, h = S * (0.02 + hash(i, 7) * 0.055), k = S * 0.03 * (hash(i, 11) - 0.5); x.moveTo(-S, y); x.lineTo(-S * 0.1, y + k); x.lineTo(S, y - k); x.lineTo(S, y + h * 0.3); x.lineTo(S * 0.15, y + h); x.lineTo(-S, y + h * 0.7); x.closePath(); } x.fill(); x.restore();
    for (const [y, r, d] of [[0.2, -0.16, 1], [0.84, 0.1, -1]]) { x.save(); x.translate(cx, H * y); x.rotate(r); const h = U * 0.085; x.fillStyle = "#f3e6e2"; x.fillRect(-S, -h / 2, S * 2, h); x.fillStyle = "#0a0406"; const step = h * 1.5, off = loop(b * step * 0.5 * d, step); x.beginPath(); for (let q = -S + off; q < S; q += step) { x.moveTo(q, h / 2); x.lineTo(q + h * 0.7, h / 2); x.lineTo(q + h * 1.4, -h / 2); x.lineTo(q + h * 0.7, -h / 2); x.closePath(); } x.fill(); x.restore(); }
  } else if (concept === "colorful") {
    const c1 = p.pop[(beat + seed) % 5], c2 = p.pop[(beat + seed + 2) % 5]; x.fillStyle = c1; x.fillRect(0, 0, W, H); x.fillStyle = mix(c1, "#ffffff", 0.28); x.save(); x.translate(cx, cy); x.rotate(-0.5); for (let i = -6; i < 7; i++) x.fillRect(-S, (i + loop(b * 0.12, 1)) * S * 0.14, S * 2, S * 0.07); x.restore();
    x.fillStyle = "#fffbe8"; x.beginPath(); x.arc(cx, cy, U * (0.47 + 0.02 * pulse), 0, TAU); x.fill(); x.lineWidth = U * 0.018; x.strokeStyle = p.ink; x.stroke(); x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, U * (0.4 + 0.02 * pulse), 0, TAU); x.fill();
    x.lineJoin = "round"; for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU + 0.3, r = 0.66 + (i % 3) * 0.12, px = cx + Math.cos(q) * W * r * 0.62, py = cy + Math.sin(q) * H * r * 0.66, own = out3((b - beat) * 3 - (i % 4) * 0.1), z = U * (0.05 + (i % 3) * 0.02) * (beat % 2 === i % 2 ? 0.8 + 0.35 * own : 1); x.save(); x.translate(px, py); x.rotate((hash(i) - 0.5) * 0.9 + Math.sin(b + i) * 0.12); if (i % 3 === 0) hornStar(x, 0, 0, z); else if (i % 3 === 1) { x.beginPath(); x.moveTo(0, z * 0.95); x.bezierCurveTo(-z * 1.7, -z * 0.1, -z * 0.8, -z * 1.3, 0, -z * 0.45); x.bezierCurveTo(z * 0.8, -z * 1.3, z * 1.7, -z * 0.1, 0, z * 0.95); } else { x.beginPath(); x.arc(0, 0, z * 0.8, 0, TAU); } x.lineWidth = z * 0.5; x.strokeStyle = "#fff"; x.stroke(); x.lineWidth = z * 0.22; x.strokeStyle = p.ink; x.stroke(); x.fillStyle = p.pop[(i + beat) % 5]; x.fill(); x.restore(); }
  } else if (concept === "retro") {
    x.fillStyle = "#5b0f24"; x.fillRect(0, 0, W, H); const c = ["#8a1f2f", "#c22f2f", "#e2571e", "#ff8a2b", "#ffbe4a", "#fff1d2"], low = H * 0.78; for (let i = 0; i < 6; i++) { x.fillStyle = c[i]; x.beginPath(); x.arc(cx, low, S * (0.78 - i * 0.115) * (1 + 0.02 * Math.sin(b * Math.PI * 0.5 - i * 0.7)), 0, TAU); x.fill(); }
    x.fillStyle = "#e2571e"; for (let i = 0; i < 6; i++) { const k = loop(b * 0.12 + i, 6) / 6; x.fillRect(cx - S * 0.21, low - S * 0.2 * (1 - k), S * 0.42, S * (0.004 + k * 0.014)); }
    x.fillStyle = "#2e0712"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, low + H * 0.03); x.quadraticCurveTo(cx, low - H * 0.05, W, low + H * 0.03); x.lineTo(W, H); x.fill();
  } else {
    const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, "#8fc7ff"); g.addColorStop(0.45, "#c4b2ff"); g.addColorStop(1, "#ffc6e8"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.7; x.drawImage(kit.pale, cx - U * 0.8, cy - U * 0.85, U * 1.6, U * 1.6); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    x.fillStyle = "#fff3c9"; x.beginPath(); x.arc(cx + U * 0.06, cy - U * 0.04, U * 0.46, 0.5, TAU - 0.9); x.arc(cx + U * 0.24, cy - U * 0.1, U * 0.36, TAU - 1.15, 0.85, true); x.fill();
    for (let i = 0; i < 26; i++) { const z = U * (0.03 + hash(i, 9) * 0.07), px = loop(hash(i, seed) * W + Math.sin(b * 0.5 + i) * U * 0.03, W), py = H * 1.05 - loop(hash(i, 4) * H * 1.15 + b * H * 0.03, H * 1.15); x.lineWidth = z * 0.09; x.strokeStyle = "rgba(255,255,255,0.9)"; x.fillStyle = rgba(["#ffffff", "#ffd3ee", "#bdeaff"][i % 3], 0.3); x.beginPath(); x.arc(px, py, z, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "rgba(255,255,255,0.9)"; x.beginPath(); x.ellipse(px - z * 0.4, py - z * 0.45, z * 0.24, z * 0.13, -0.7, 0, TAU); x.fill(); }
  }
  x.restore();
}
