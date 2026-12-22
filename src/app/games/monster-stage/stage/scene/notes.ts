import type { Judgement, Lane, NoteFrame } from "../contract";

export const LANE_COLORS: [string, string, string] = ["#a78bfa", "#ff2e88", "#38bdf8"];

/** STUB (Visual is drawing it): plain circles. */
export function drawNote(ctx: CanvasRenderingContext2D, n: NoteFrame) {
  ctx.strokeStyle = ctx.fillStyle = LANE_COLORS[n.lane];
  if (n.tail) { ctx.lineWidth = n.r; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(n.tail.x, n.tail.y); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
}

/** The hit ring of a lane. `press` 0..1 while the lane is pressed; `beatPulse` 0..1, 1 on the beat. */
export function drawRing(ctx: CanvasRenderingContext2D, lane: Lane, x: number, y: number, r: number, press: number, beatPulse: number) {
  ctx.strokeStyle = LANE_COLORS[lane]; ctx.lineWidth = 3 + press * 4 + beatPulse * 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}

/** Burst on a hit; `age` 0..1. */
export function drawBurst(ctx: CanvasRenderingContext2D, lane: Lane, x: number, y: number, r: number, age: number, judgement: Judgement) {
  if (judgement === "miss") return;
  ctx.globalAlpha = 1 - age; ctx.strokeStyle = LANE_COLORS[lane]; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, r * (1 + age), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
}
