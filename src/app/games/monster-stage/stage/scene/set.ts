import type { Layout } from "./plan.ts";
import { mix, rgba, type Palette } from "./palette.ts";
import { clearSeats, paintShow, SHOW_LAMPS, SHOW_SET, type ShowVenue } from "./shows.ts";
import { canvas, glow, haze, seeded, soften, wipe, type Sprite } from "./sprites.ts";

/**
 * The three places, painted once in ink-and-flat-colour like our illustrated backgrounds.
 * `back` is behind the LED wall, `mid` in front of it (frame, truss, speakers, cables), `front` is the
 * edge of the stage that covers the lower part of the performers, and `shade` keeps the lower third calm.
 */
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
/** The set is painted a little wider and taller than the screen, so the camera can move. */
export const MARGIN = 0.12;

export type StageSet = {
  back: Sprite;
  mid: Sprite;
  front: Sprite;
  shade: Sprite;
  /** Rows of lamps on the truss: x, y of each moving head. */
  heads: { x: number; y: number }[];
  /** Small bulbs that twinkle (fairy lights): x, y. */
  bulbs: Float32Array;
  /** Windows that light up with the music (street only): x, y, w, h. */
  windows: number[][];
  lamps: number[][];
  /** Fase 2, music shows: lamps of the painting that follow the beat: x, y, size, index of SHOW_LAMPS. */
  glows: number[][];
};

const INK = "#05030d";

export function buildSet(pal: Palette, L: Layout, scale: number, street: HTMLImageElement | null, show: ShowVenue | null = null): StageSet {
  const { W, H } = L;
  const mx = W * MARGIN, my = H * MARGIN;
  const make = (tall = H + my * 2) => {
    const [c, x] = canvas((W + mx * 2) * scale, tall * scale);
    x.scale(scale, scale); x.translate(mx, my);
    x.lineJoin = "round"; x.lineCap = "round";
    return [c, x] as const;
  };
  const [back, b] = make();
  // Nothing of `mid` is lower than the performers: a shorter picture is less to paint.
  const [mid, m] = make(my + L.base + H * 0.04);
  const heads: { x: number; y: number }[] = [];
  const bulbs: number[] = [];
  const windows: number[][] = [];
  const lamps: number[][] = [];
  const glows: number[][] = [];
  const r = seeded(L.venue === "street" ? 3 : L.venue === "showcase" ? 5 : 8);
  const ink = Math.max(1.2, H * 0.0022);
  const full = (x: Ctx, fill: string | CanvasGradient) => { x.fillStyle = fill; x.fillRect(-mx, -my, W + mx * 2, H + my * 2); };
  const smoke = [haze(mix(pal.haze[0], "#ffffff", 0.1), 11), haze(pal.haze[1], 23)];
  const puff = (x: Ctx, i: number, px: number, py: number, w: number, h: number, a: number) => { x.globalAlpha = a; x.drawImage(smoke[i], px - w / 2, py - h / 2, w, h); x.globalAlpha = 1; };

  /* -------------------------------- helpers ------------------------------- */

  const steel = mix("#2a2146", pal.ambient, 0.3), edge = mix(steel, pal.rims[1], 0.55);
  function trussBar(x: Ctx, x0: number, y0: number, x1: number, y1: number, t: number, tint = edge) {
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    x.save(); x.translate(x0, y0); x.rotate(a);
    const n = Math.max(2, Math.round(len / (t * 1.15)));
    const zig = () => { x.beginPath(); for (let i = 0; i < n; i++) { const u = (i / n) * len, v = ((i + 1) / n) * len; x.moveTo(u, i % 2 ? t : 0); x.lineTo(v, i % 2 ? 0 : t); } x.stroke(); };
    x.fillStyle = rgba(INK, 0.55); x.fillRect(0, 0, len, t);
    x.strokeStyle = INK; x.lineWidth = t * 0.2 + ink * 1.4; zig();
    x.strokeStyle = steel; x.lineWidth = t * 0.12; zig();
    for (const yy of [0, t]) {
      x.strokeStyle = INK; x.lineWidth = t * 0.26 + ink * 1.6; x.beginPath(); x.moveTo(0, yy); x.lineTo(len, yy); x.stroke();
      x.strokeStyle = steel; x.lineWidth = t * 0.24; x.stroke();
      x.strokeStyle = yy ? tint : mix(steel, "#ffffff", 0.12); x.lineWidth = t * 0.07; x.beginPath(); x.moveTo(0, yy + (yy ? t * 0.07 : -t * 0.05)); x.lineTo(len, yy + (yy ? t * 0.07 : -t * 0.05)); x.stroke();
    }
    x.restore();
  }
  function speakerArray(x: Ctx, px: number, py: number, w: number, n: number, side: number) {
    x.strokeStyle = INK; x.lineWidth = ink;
    x.beginPath(); x.moveTo(px, py - w * 1.2); x.lineTo(px, py); x.stroke();
    for (let i = 0; i < n; i++) {
      const y = py + i * w * 0.42, off = side * i * i * w * 0.012;
      x.fillStyle = mix("#0e0a1c", pal.ambient, 0.4);
      x.beginPath(); x.moveTo(px - w / 2 + off, y); x.lineTo(px + w / 2 + off, y); x.lineTo(px + w * 0.46 + off, y + w * 0.38); x.lineTo(px - w * 0.46 + off, y + w * 0.38); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = rgba(pal.rims[side > 0 ? 0 : 1], 0.6); x.fillRect(px - side * w * 0.47 + off - (side > 0 ? 0 : w * 0.05), y + w * 0.03, w * 0.05, w * 0.32);
      x.fillStyle = rgba("#ffffff", 0.05); x.fillRect(px - w * 0.36 + off, y + w * 0.08, w * 0.72, w * 0.05);
    }
  }
  function fairy(x: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, n: number) {
    x.strokeStyle = rgba(INK, 0.9); x.lineWidth = ink * 0.9;
    x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); x.stroke();
    for (let i = 1; i < n; i++) {
      const k = i / n, q = 1 - k;
      const px = q * q * x0 + 2 * q * k * ((x0 + x1) / 2) + k * k * x1, py = q * q * y0 + 2 * q * k * ((y0 + y1) / 2 + sag * 2) + k * k * y1;
      x.fillStyle = INK; x.fillRect(px - ink, py, ink * 2, ink * 2.4);
      bulbs.push(px, py + ink * 4);
    }
  }
  function floor(top: string, deep: string, lines: number) {
    const y0 = L.horizon;
    const g = b.createLinearGradient(0, y0, 0, H);
    g.addColorStop(0, top); g.addColorStop(0.35, mix(top, deep, 0.6)); g.addColorStop(1, deep);
    b.fillStyle = g; b.fillRect(-mx, y0, W + mx * 2, H + my - y0);
    b.strokeStyle = rgba(INK, 0.55); b.lineWidth = ink * 0.8;
    b.beginPath();
    for (let i = -lines; i <= lines; i++) { b.moveTo(W / 2 + i * W * 0.045, y0); b.lineTo(W / 2 + i * W * 0.2, H + my); }
    for (let i = 1; i < 7; i++) { const y = y0 + (H + my - y0) * Math.pow(i / 7, 1.9); b.moveTo(-mx, y); b.lineTo(W + mx, y); }
    b.stroke();
  }

  /* --------------------------------- places -------------------------------- */

  const night = b.createLinearGradient(0, -my, 0, L.horizon);
  if (show) {
    full(b, pal.night);
    if (street) {
      // Only a touch of softness: it is far away, and it is the best thing of the show.
      const soft = soften(street, 1344, 768, 0.8);
      if (show === "meeting") clearSeats(soft.getContext("2d")!);
      const at = paintShow(b, soft, show, pal, { W, H, mx, my, horizon: L.horizon, base: L.base });
      wipe(soft);
      const X = (v: number) => at.x + v * at.s, Y = (v: number) => at.y + v * at.s;
      SHOW_LAMPS[show].forEach(([px, py, size], i) => glows.push([X(px), Y(py), size * at.s, i]));
      for (const [px, py] of SHOW_SET[show].tiny) bulbs.push(X(px), Y(py));
    }
    puff(b, 0, W * 0.2, L.horizon * 0.95, W * 0.9, H * 0.24, 0.16); puff(b, 1, W * 0.8, L.horizon * 0.98, W * 0.9, H * 0.22, 0.16);
    const t = H * (L.portrait ? 0.021 : 0.028);
    trussBar(m, -mx, L.truss, W + mx, L.truss, t);
    const n = L.portrait ? 6 : 10;
    for (let i = 0; i < n; i++) heads.push({ x: W * ((i + 0.5) / n) * 1.06 - W * 0.03, y: L.truss + t * 1.5 });
  } else if (L.venue === "hall") {
    night.addColorStop(0, pal.night); night.addColorStop(0.6, mix(pal.night, pal.ambient, 0.9)); night.addColorStop(1, mix(pal.ambient, pal.haze[0], 0.35));
    full(b, night);
    puff(b, 0, W * 0.2, L.horizon * 0.55, W * 0.9, H * 0.42, 0.3); puff(b, 0, W * 0.85, L.horizon * 0.62, W * 0.9, H * 0.4, 0.3); puff(b, 1, W * 0.5, L.horizon * 0.95, W * 1.2, H * 0.25, 0.22);
    // The stands on both sides of the stage, full of tiny lights.
    for (let i = 0; i < 420; i++) {
      const side = r() < 0.5 ? -1 : 1, u = r(), v = r();
      const px = side < 0 ? -mx + u * (L.wall.x + mx) : L.wall.x + L.wall.w + u * (W + mx - L.wall.x - L.wall.w);
      const e = side < 0 ? 1 - u : u;
      const py = L.horizon - H * 0.02 - v * H * (0.1 + 0.16 * e);
      b.fillStyle = [pal.sticks[0], pal.sticks[1], pal.sticks[2]][Math.floor(r() * 3)]; b.globalAlpha = 0.2 + r() * 0.65;
      b.beginPath(); b.arc(px, py, H * (0.0009 + r() * 0.0016), 0, TAU); b.fill();
    }
    b.globalAlpha = 1;
    floor(mix(pal.ambient, "#000000", 0.25), pal.night, 14);
    // Raised steps under the wall, with a line of light on each.
    for (let i = 0; i < 2; i++) {
      const y = L.horizon + i * L.ph * 0.055 - L.ph * 0.02, w = L.wall.w * (1.02 + i * 0.12);
      b.fillStyle = mix("#0b0718", pal.ambient, 0.5 - i * 0.2); b.fillRect(W / 2 - w / 2, y, w, L.ph * 0.055);
      b.fillStyle = mix(pal.rims[i ? 1 : 0], "#ffffff", 0.4); b.fillRect(W / 2 - w / 2, y, w, Math.max(1.5, H * 0.003));
    }
    // Frame of the wall and the side towers.
    const t = H * (L.portrait ? 0.021 : 0.03), wx = L.wall.x, ww = L.wall.w;
    m.strokeStyle = INK; m.lineWidth = H * 0.009; m.strokeRect(wx, L.wall.y, ww, L.wall.h);
    m.strokeStyle = mix(steel, pal.rims[0], 0.35); m.lineWidth = H * 0.0025; m.strokeRect(wx - H * 0.004, L.wall.y - H * 0.004, ww + H * 0.008, L.wall.h + H * 0.008);
    m.strokeStyle = rgba(INK, 0.35); m.lineWidth = ink * 0.8;
    m.beginPath(); for (let i = 1; i < 6; i++) { m.moveTo(wx + (ww * i) / 6, L.wall.y); m.lineTo(wx + (ww * i) / 6, L.wall.y + L.wall.h); } for (let i = 1; i < 4; i++) { m.moveTo(wx, L.wall.y + (L.wall.h * i) / 4); m.lineTo(wx + ww, L.wall.y + (L.wall.h * i) / 4); } m.stroke();
    if (!L.portrait) {
      for (const s of [-1, 1]) {
        const tx = s < 0 ? wx - t * 2.4 : wx + ww + t * 1.4;
        trussBar(m, tx, L.horizon + L.ph * 0.03, tx, -my, t, mix(steel, pal.rims[s < 0 ? 0 : 1], 0.6));
        speakerArray(m, s < 0 ? wx - W * 0.075 : wx + ww + W * 0.075, H * 0.1, H * 0.085, 7, s);
      }
    }
    trussBar(m, -mx, L.truss, W + mx, L.truss, t);
    trussBar(m, -mx, L.truss - H * 0.075, W + mx, L.truss - H * 0.075, t * 0.7);
    const n = L.portrait ? 7 : 12;
    for (let i = 0; i < n; i++) heads.push({ x: W * ((i + 0.5) / n) * 1.06 - W * 0.03, y: L.truss + t * 1.5 });
  } else if (L.venue === "showcase") {
    const wall = mix("#1b2038", pal.ambient, 0.55);
    night.addColorStop(0, mix(wall, "#000000", 0.6)); night.addColorStop(0.55, wall); night.addColorStop(1, mix(wall, pal.haze[0], 0.28));
    full(b, night);
    // Wall joints and patches of brick, as in the painted room.
    b.strokeStyle = rgba(INK, 0.6); b.lineWidth = ink * 0.8;
    const bw = H * 0.052, bh = H * 0.021;
    for (let j = 0; j < 26; j++) for (let i = -4; i < (W + mx * 2) / bw; i++) {
      const px = -mx + i * bw + (j % 2) * bw * 0.5, py = -my + H * 0.1 + j * bh;
      const patch = Math.sin(px * 0.011 + 2) + Math.sin(py * 0.018 + px * 0.004) + r() * 0.7;
      if (patch < 0.95 || py > L.horizon - bh) continue;
      b.fillStyle = rgba(mix(wall, r() < 0.5 ? "#000000" : pal.haze[0], 0.22), 0.6); b.fillRect(px, py, bw, bh); b.strokeRect(px, py, bw, bh);
    }
    for (const px of [W * 0.02, W * 0.98]) { b.fillStyle = mix(wall, "#000000", 0.35); b.fillRect(px - H * 0.03, -my, H * 0.06, L.horizon + my); b.strokeRect(px - H * 0.03, -my, H * 0.06, L.horizon + my); }
    puff(b, 0, W * 0.15, L.horizon * 0.5, W * 0.8, H * 0.4, 0.42); puff(b, 1, W * 0.88, L.horizon * 0.45, W * 0.7, H * 0.4, 0.3); puff(b, 0, W * 0.6, L.horizon * 0.2, W * 0.9, H * 0.3, 0.3);
    // Ceiling pipes.
    for (let i = 0; i < 3; i++) {
      const y = -my + H * (0.07 + i * 0.035), t = H * (0.016 - i * 0.003);
      b.fillStyle = mix("#141128", pal.haze[0], 0.12 + i * 0.05); b.fillRect(-mx, y, W + mx * 2, t); b.strokeStyle = INK; b.lineWidth = ink; b.strokeRect(-mx - 5, y, W + mx * 2 + 10, t);
      b.fillStyle = rgba("#ffffff", 0.1); b.fillRect(-mx, y + t * 0.2, W + mx * 2, t * 0.14);
    }
    floor(mix("#1a1226", pal.ambient, 0.5), pal.night, 11);
    b.fillStyle = mix("#0c0818", pal.ambient, 0.35); b.fillRect(-mx, L.horizon - L.ph * 0.05, W + mx * 2, L.ph * 0.055);
    b.strokeStyle = INK; b.lineWidth = ink; b.strokeRect(-mx - 4, L.horizon - L.ph * 0.05, W + mx * 2 + 8, L.ph * 0.055);
    // Projection screen: roller on top, bar below.
    const { x: wx, y: wy, w: ww, h: wh } = L.wall;
    m.strokeStyle = INK; m.lineWidth = H * 0.007; m.strokeRect(wx, wy, ww, wh);
    const roll = H * 0.019;
    m.fillStyle = mix(steel, pal.haze[0], 0.35); m.strokeStyle = INK; m.lineWidth = ink * 1.2;
    m.beginPath(); m.roundRect(wx - H * 0.018, wy - roll, ww + H * 0.036, roll, roll / 2); m.fill(); m.stroke();
    m.fillStyle = rgba("#ffffff", 0.22); m.fillRect(wx, wy - roll * 0.78, ww, roll * 0.16);
    m.fillStyle = mix(steel, "#000000", 0.2); m.beginPath(); m.roundRect(wx - H * 0.008, wy + wh, ww + H * 0.016, H * 0.009, 3); m.fill(); m.stroke();
    // A bar with six simple lamps, and two speakers on stands.
    m.strokeStyle = INK; m.lineWidth = H * 0.011; m.beginPath(); m.moveTo(-mx, L.truss); m.lineTo(W + mx, L.truss); m.stroke();
    m.strokeStyle = mix(steel, "#ffffff", 0.12); m.lineWidth = H * 0.0055; m.stroke();
    for (const s of [-1, 1]) {
      const px = L.portrait ? W / 2 + s * W * 0.485 : W / 2 + s * (ww / 2 + H * 0.13), pw = H * (L.portrait ? 0.045 : 0.07), py = L.horizon - L.ph * 0.42;
      m.strokeStyle = INK; m.lineWidth = H * 0.007; m.beginPath(); m.moveTo(px, py); m.lineTo(px, L.horizon + L.ph * 0.1); m.stroke();
      m.fillStyle = "#120d22"; m.lineWidth = ink * 1.3; m.beginPath(); m.roundRect(px - pw / 2, py - pw * 1.65, pw, pw * 1.7, 4); m.fill(); m.stroke();
      m.fillStyle = rgba(pal.rims[s < 0 ? 0 : 1], 0.55); m.fillRect(px - s * pw * 0.46 - (s < 0 ? pw * 0.04 : 0), py - pw * 1.55, pw * 0.045, pw * 1.5);
      for (const [oy, rr] of [[-1.25, 0.18], [-0.52, 0.34]]) { m.strokeStyle = mix("#120d22", pal.haze[0], 0.5); m.lineWidth = ink; m.fillStyle = "#07040f"; m.beginPath(); m.arc(px, py + oy * pw, rr * pw, 0, TAU); m.fill(); m.stroke(); m.beginPath(); m.arc(px, py + oy * pw, rr * pw * 0.45, 0, TAU); m.stroke(); }
    }
    fairy(m, -mx, H * 0.13, wx - H * 0.01, H * 0.05, H * 0.05, L.portrait ? 5 : 11); fairy(m, wx + ww + H * 0.01, H * 0.05, W + mx, H * 0.14, H * 0.05, L.portrait ? 5 : 11);
    if (L.portrait) fairy(m, -mx, H * 0.03, W + mx, H * 0.035, H * 0.03, 15);
    const n = L.portrait ? 5 : 7;
    for (let i = 0; i < n; i++) heads.push({ x: W * ((i + 0.5) / n), y: L.truss + H * 0.012 });
  } else {
    // The painted street at dusk, taken to evening.
    full(b, "#120c2c");
    const bottom = L.base - L.ph * 0.1;
    const s = Math.max((W + mx * 2) / 1344, (bottom + my) / 768);
    const iw = 1344 * s, ih = 768 * s, ix = W / 2 - 670 * s, iy = bottom - ih;
    if (street) {
      const x0 = Math.min(-mx, ix);
      // At this size the picture is far away: a touch of softness gives depth.
      const soft = soften(street, Math.min(1344, iw * scale), Math.min(768, ih * scale), 1.6);
      b.drawImage(soft, ix, iy, iw, ih);
      if (ix > -mx) { b.save(); b.translate(ix, 0); b.scale(-1, 1); b.drawImage(soft, 0, iy, iw, ih); b.restore(); }
      if (ix + iw < W + mx) { b.save(); b.translate(ix + iw, 0); b.scale(-1, 1); b.drawImage(soft, -iw, iy, iw, ih); b.restore(); }
      wipe(soft);
      b.globalCompositeOperation = "multiply";
      const g = b.createLinearGradient(0, -my, 0, bottom);
      g.addColorStop(0, mix("#2a2c74", pal.ambient, 0.35)); g.addColorStop(0.55, mix("#6a4a9c", pal.haze[0], 0.25)); g.addColorStop(1, mix("#b0689a", pal.haze[1], 0.35));
      b.fillStyle = g; b.fillRect(x0, -my, W + mx * 2 - x0, bottom + my);
      b.globalCompositeOperation = "source-over";
    }
    // First stars.
    for (let i = 0; i < 60; i++) { b.globalAlpha = 0.2 + r() * 0.6; b.fillStyle = "#fff4e0"; b.beginPath(); b.arc(-mx + r() * (W + mx * 2), -my + r() * L.horizon * 0.6, H * (0.0006 + r() * 0.0012), 0, TAU); b.fill(); }
    b.globalAlpha = 1;
    // Road: wet asphalt that takes the light, with a crossing.
    const g = b.createLinearGradient(0, bottom, 0, H);
    g.addColorStop(0, mix("#4a3357", pal.haze[1], 0.25)); g.addColorStop(0.3, "#241733"); g.addColorStop(1, "#0c0717");
    b.fillStyle = g; b.fillRect(-mx, bottom, W + mx * 2, H + my - bottom);
    b.strokeStyle = INK; b.lineWidth = ink * 1.2; b.beginPath(); b.moveTo(-mx, bottom); b.lineTo(W + mx, bottom); b.stroke();
    for (const [px, py, pw, ph] of [[549, 433, 54, 69], [645, 433, 54, 69], [740, 433, 54, 69], [549, 566, 54, 69], [645, 566, 54, 69], [740, 566, 54, 69], [549, 699, 54, 69], [645, 699, 54, 69], [740, 699, 54, 69]]) windows.push([ix + px * s, iy + py * s, pw * s, ph * s]);
    lamps.push([ix + 1050 * s, iy + 288 * s, s], [ix + 340 * s, iy + 524 * s, s * 0.7]);
    // A street lamp on each side, like the ones in the painting but next to us.
    for (const side of [-1, 1]) {
      const px = W / 2 + side * (L.portrait ? W * 0.47 : W * 0.44), top0 = H * (L.portrait ? 0.215 : 0.2), foot = L.base + H * 0.02, arm = H * 0.05, tk = H * 0.0085;
      m.strokeStyle = INK; m.lineWidth = tk + ink * 2; const post = () => { m.beginPath(); m.moveTo(px, foot); m.lineTo(px, top0); m.bezierCurveTo(px, top0 - arm * 0.8, px - side * arm * 0.6, top0 - arm * 0.9, px - side * arm * 1.1, top0 - arm * 0.35); m.stroke(); };
      post(); m.strokeStyle = "#3a2f55"; m.lineWidth = tk; post(); m.strokeStyle = rgba("#ffcf8f", 0.45); m.lineWidth = tk * 0.25; post();
      const lx = px - side * arm * 1.1, ly = top0 - arm * 0.3;
      m.fillStyle = "#2b2244"; m.strokeStyle = INK; m.lineWidth = ink * 1.3;
      m.beginPath(); m.moveTo(lx - arm * 0.5, ly + arm * 0.3); m.quadraticCurveTo(lx, ly - arm * 0.45, lx + arm * 0.5, ly + arm * 0.3); m.closePath(); m.fill(); m.stroke();
      m.fillStyle = "#fff3d2"; m.beginPath(); m.ellipse(lx, ly + arm * 0.32, arm * 0.42, arm * 0.14, 0, 0, TAU); m.fill(); m.stroke();
      lamps.push([lx, ly + arm * 0.34, H / 900]);
    }
    // Cables of fairy lights across the street.
    const top = L.portrait ? 0.1 : 0.045;
    fairy(m, -mx, H * (top + 0.02), W + mx, H * top, H * 0.055, L.portrait ? 15 : 26);
    fairy(m, -mx, H * (top + 0.1), W + mx, H * (top - 0.02), H * 0.045, L.portrait ? 13 : 24);
    if (!L.portrait) fairy(m, -mx, H * (top - 0.05), W + mx, H * (top + 0.12), H * 0.05, 25);
    // The only gear: a small amplifier and a microphone on a stand, on each side.
    const a = H * (L.portrait ? 0.058 : 0.1), ax = L.portrait ? W * 0.05 : W * 0.5 - L.ph * 1.13, ay = L.base - L.ph * 0.12;
    m.fillStyle = "#1a1226"; m.strokeStyle = INK; m.lineWidth = ink * 1.4; m.beginPath(); m.roundRect(ax - a / 2, ay - a * 0.95, a, a, a * 0.08); m.fill(); m.stroke();
    m.fillStyle = "#3b2a4c"; m.fillRect(ax - a * 0.4, ay - a * 0.68, a * 0.8, a * 0.62); m.strokeRect(ax - a * 0.4, ay - a * 0.68, a * 0.8, a * 0.62);
    m.fillStyle = "#120b1e"; m.beginPath(); m.arc(ax, ay - a * 0.37, a * 0.25, 0, TAU); m.fill(); m.stroke(); m.fillStyle = "#4a3560"; m.beginPath(); m.arc(ax, ay - a * 0.37, a * 0.09, 0, TAU); m.fill();
    m.fillStyle = "#ffcf7a"; for (let i = 0; i < 4; i++) m.fillRect(ax - a * 0.34 + i * a * 0.13, ay - a * 0.85, a * 0.06, a * 0.06);
    m.fillStyle = "#ff4d5e"; m.fillRect(ax + a * 0.28, ay - a * 0.85, a * 0.06, a * 0.06);
  }

  /* ------------------------------ front of stage ---------------------------- */

  const [front, f] = canvas((W + mx * 2) * scale, H * 0.3 * scale);
  f.scale(scale, scale); f.translate(mx, H * 0.1);
  // y = 0 is the lower edge of the performers.
  if (L.venue !== "street") {
    const lip = -L.ph * 0.075;
    const g = f.createLinearGradient(0, lip, 0, H * 0.12);
    g.addColorStop(0, mix("#151028", pal.ambient, 0.6)); g.addColorStop(1, pal.night);
    f.fillStyle = g; f.fillRect(-mx, lip, W + mx * 2, H * 0.2);
    f.fillStyle = INK; f.fillRect(-mx, lip - H * 0.002, W + mx * 2, H * 0.004);
    const strip = f.createLinearGradient(0, 0, W, 0);
    strip.addColorStop(0, pal.rims[0]); strip.addColorStop(0.5, "#ffffff"); strip.addColorStop(1, pal.rims[1]);
    f.fillStyle = strip; f.fillRect(-mx, lip + H * 0.004, W + mx * 2, Math.max(1.5, H * 0.0035));
    // Floor monitors facing the performers.
    const n = L.portrait ? 2 : 4, mw = L.ph * (L.portrait ? 0.3 : 0.24);
    for (let i = 0; i < n; i++) {
      const px = L.portrait ? W * (i ? 0.66 : 0.34) : W * 0.5 + (i - 1.5) * L.ph * 0.62;
      f.fillStyle = "#0b0716"; f.strokeStyle = INK; f.lineWidth = ink * 1.3; f.lineJoin = "round";
      f.beginPath(); f.moveTo(px - mw / 2, lip + H * 0.006); f.lineTo(px - mw * 0.4, lip - mw * 0.36); f.lineTo(px + mw * 0.4, lip - mw * 0.36); f.lineTo(px + mw / 2, lip + H * 0.006); f.closePath(); f.fill(); f.stroke();
      f.strokeStyle = rgba(mix(pal.rims[i % 2], "#ffffff", 0.3), 0.85); f.lineWidth = ink; f.beginPath(); f.moveTo(px - mw * 0.39, lip - mw * 0.35); f.lineTo(px + mw * 0.39, lip - mw * 0.35); f.stroke();
      f.strokeStyle = rgba(pal.haze[0], 0.35); f.lineWidth = ink * 0.7; f.beginPath(); for (let k = 1; k < 5; k++) { const yy = lip - mw * 0.33 + k * mw * 0.066; f.moveTo(px - mw * 0.38, yy); f.lineTo(px + mw * 0.38, yy); } f.stroke();
    }
  }
  // Low smoke that eats the cut of the pictures.
  const low = haze(mix(pal.haze[0], pal.haze[1], 0.35), 41);
  for (let i = 0; i < (L.portrait ? 3 : 5); i++) { f.globalAlpha = 0.5; f.drawImage(low, -mx + (i / (L.portrait ? 3 : 5)) * (W + mx * 2) - W * 0.05, -L.ph * 0.17 - (i % 2) * H * 0.012, (W + mx * 2) / (L.portrait ? 2.2 : 3.6), L.ph * 0.3); }
  f.globalAlpha = 1;

  const [shade, sh] = canvas(64, 256);
  const sg = sh.createLinearGradient(0, 0, 0, 256);
  const k = Math.min(0.9, (L.base - H * 0.01) / H);
  sg.addColorStop(0, rgba(pal.night, L.venue === "street" ? 0 : 0.28)); sg.addColorStop(0.16, rgba(pal.night, 0)); sg.addColorStop(k - 0.06, rgba(pal.night, 0));
  sg.addColorStop(k + 0.06, rgba(pal.night, 0.5)); sg.addColorStop(Math.min(1, k + 0.18), rgba(pal.night, 0.74)); sg.addColorStop(1, rgba(pal.night, 0.9));
  sh.fillStyle = sg; sh.fillRect(0, 0, 64, 256);

  return { back, mid, front, shade, heads, bulbs: Float32Array.from(bulbs), windows, lamps, glows };
}

/** A moving head lamp, hanging from the truss. The pivot is the centre of the picture. */
export function headLamp(pal: Palette, u: number): Sprite {
  const [c, x] = canvas(u * 2.4, u * 2.4);
  x.translate(c.width / 2, c.height / 2); x.scale(u, u); x.lineJoin = "round";
  x.fillStyle = "#17112a"; x.strokeStyle = INK; x.lineWidth = 0.1;
  x.beginPath(); x.roundRect(-0.36, -0.75, 0.72, 1.15, 0.2); x.fill(); x.stroke();
  x.beginPath(); x.roundRect(-0.46, 0.2, 0.92, 0.42, 0.12); x.fill(); x.stroke();
  x.strokeStyle = rgba(pal.rims[1], 0.8); x.lineWidth = 0.06; x.beginPath(); x.moveTo(-0.28, -0.6); x.lineTo(-0.28, 0.2); x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.ellipse(0, 0.62, 0.34, 0.12, 0, 0, TAU); x.fill();
  return c;
}

export const floorPool = (color: string) => glow(color, 128, 0.12);

/** Fase 2: the platform behind which four of the seven stand. Lamps in the colours of the concept, painted once. */
export function buildRiser(pal: Palette, L: Layout, scale: number): Sprite {
  const w = L.portrait ? L.W * 1.3 : (L.xs[2] - L.W / 2) * 5.6, h = L.ph * (L.portrait ? 0.62 : 0.5), top = h * 0.09;
  const [c, x] = canvas(w * scale, h * scale);
  x.scale(scale, scale);
  const front = x.createLinearGradient(0, top, 0, h);
  front.addColorStop(0, mix(pal.night, pal.led[1], 0.75)); front.addColorStop(0.5, mix(pal.night, pal.led[1], 0.35)); front.addColorStop(1, rgba(pal.night, 0.2));
  x.fillStyle = front; x.fillRect(0, top, w, h - top);
  const n = L.portrait ? 9 : 14, cell = w / n;
  for (let i = 0; i < n; i++) {
    const px = i * cell, a = i % 2 ? pal.led[2] : pal.led[1], g = x.createLinearGradient(0, top, 0, h);
    g.addColorStop(0, rgba(a, 0.85)); g.addColorStop(0.7, rgba(a, 0.12)); g.addColorStop(1, rgba(a, 0));
    x.fillStyle = g; x.beginPath();
    // The same drawing as the wall: arches, cuts, dots, stripes, scallops.
    if (pal.concept === "rebel") { x.moveTo(px, h); x.lineTo(px + cell * 0.7, top); x.lineTo(px + cell * 1.1, top); x.lineTo(px + cell * 0.4, h); }
    else if (pal.concept === "retro") for (let k = 0; k < 3; k++) x.rect(px, top + (k + 0.4) * (h - top) * 0.22, cell, (h - top) * 0.09);
    else if (pal.concept === "colorful") { x.arc(px + cell / 2, top + cell * 0.55, cell * 0.36, 0, TAU); }
    else { x.moveTo(px + cell * 0.08, h); x.lineTo(px + cell * 0.08, top + cell * 0.5); x.arc(px + cell / 2, top + cell * 0.52, cell * 0.42, Math.PI, TAU); x.lineTo(px + cell * 0.92, h); }
    if (pal.concept === "colorful") x.fillStyle = pal.beams[i % 3];
    x.fill();
  }
  x.fillStyle = INK; x.fillRect(0, 0, w, top);
  x.fillStyle = pal.beams[1]; x.fillRect(0, top * 0.18, w, top * 0.34);
  x.fillStyle = "rgba(255,255,255,0.75)"; x.fillRect(0, top * 0.26, w, top * 0.12);
  // The two ends fade in the dark.
  x.globalCompositeOperation = "destination-in";
  const side = x.createLinearGradient(0, 0, w, 0); side.addColorStop(0, "rgba(0,0,0,0)"); side.addColorStop(0.1, "#000"); side.addColorStop(0.9, "#000"); side.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = side; x.fillRect(0, 0, w, h);
  return c;
}
