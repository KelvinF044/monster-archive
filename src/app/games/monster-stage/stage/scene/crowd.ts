import type { Venue } from "../contract.ts";
import type { Layout } from "./plan.ts";
import { mix, rgba, type Palette } from "./palette.ts";
import { canvas, glow, hornStar, seeded, type Sprite } from "./sprites.ts";

/**
 * The audience in front of us: dark heads and raised arms with a thin rim of stage light, painted once
 * per kind of person and stamped every frame. They hide the lower edge of the performers, as in a real
 * live broadcast filmed from the pit. Unit = the radius of a head.
 */
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

type Hair = "bob" | "long" | "pony" | "buns" | "cap" | "beanie" | "short" | "bow" | "suit" | "suit2" | "wave";
const STUDENTS: Hair[] = ["bob", "pony", "beanie", "long", "cap", "wave", "buns", "short"];
const FANS: Hair[] = ["bob", "long", "pony", "buns", "bow", "cap", "wave", "short"];

function body(x: Ctx, hair: Hair) {
  const suit = hair === "suit" || hair === "suit2";
  const s = suit ? 1.16 : 1;
  x.moveTo(-2.5 * s, 7);
  x.bezierCurveTo(-2.7 * s, 3.4, -2.1 * s, 2.25, -0.95, 1.85);
  x.lineTo(-0.5, 0.9); x.lineTo(0.5, 0.9); x.lineTo(0.95, 1.85);
  x.bezierCurveTo(2.1 * s, 2.25, 2.7 * s, 3.4, 2.5 * s, 7);
  x.closePath();
}

function head(x: Ctx, hair: Hair) {
  const o = (cx: number, cy: number, rx: number, ry: number, a = 0) => { x.moveTo(cx + rx, cy); x.ellipse(cx, cy, rx, ry, a, 0, TAU); };
  switch (hair) {
    case "bob":
      x.moveTo(-1.12, 1.25); x.bezierCurveTo(-1.62, -0.2, -1.2, -1.36, 0, -1.36); x.bezierCurveTo(1.2, -1.36, 1.62, -0.2, 1.12, 1.25); x.quadraticCurveTo(0, 1.6, -1.12, 1.25);
      break;
    case "long":
      x.moveTo(-1.25, 4.1); x.bezierCurveTo(-1.55, 1.6, -1.6, -1.38, 0, -1.38); x.bezierCurveTo(1.6, -1.38, 1.55, 1.6, 1.25, 4.1); x.quadraticCurveTo(0.6, 3.7, 0.1, 4.2); x.quadraticCurveTo(-0.6, 3.7, -1.25, 4.1);
      break;
    case "wave":
      x.moveTo(-1.3, 3.2); x.bezierCurveTo(-2.05, 2.4, -1.25, 1.6, -1.55, 0.7); x.bezierCurveTo(-1.7, -0.6, -1.1, -1.4, 0, -1.4); x.bezierCurveTo(1.1, -1.4, 1.7, -0.6, 1.55, 0.7); x.bezierCurveTo(1.25, 1.6, 2.05, 2.4, 1.3, 3.2); x.quadraticCurveTo(0.7, 2.7, 0.1, 3.3); x.quadraticCurveTo(-0.6, 2.7, -1.3, 3.2);
      break;
    case "pony":
      o(0, 0, 1.02, 1.18);
      x.moveTo(-0.2, -1.1); x.bezierCurveTo(0.9, -2.3, 2.1, -1.2, 1.75, 0.4); x.bezierCurveTo(1.6, 1.5, 2.0, 2.0, 1.6, 2.9); x.bezierCurveTo(1.2, 2.2, 0.8, 1.2, 0.95, 0.2); x.bezierCurveTo(1.0, -0.6, 0.6, -0.9, -0.2, -0.7); x.closePath();
      break;
    case "buns":
      o(0, 0, 1.06, 1.16); o(-0.98, -1.12, 0.56, 0.52); o(0.98, -1.12, 0.56, 0.52);
      break;
    case "cap":
      o(0, 0.15, 0.98, 1.1);
      x.moveTo(-1.1, -0.2); x.bezierCurveTo(-1.1, -1.55, 1.1, -1.55, 1.1, -0.2); x.closePath();
      x.moveTo(0.3, -0.5); x.quadraticCurveTo(1.7, -0.62, 1.85, -0.2); x.quadraticCurveTo(1.2, -0.06, 0.4, -0.12); x.closePath();
      break;
    case "beanie":
      o(0, 0.2, 1, 1.08);
      x.moveTo(-1.14, 0); x.bezierCurveTo(-1.16, -1.9, 1.16, -1.9, 1.14, 0); x.closePath(); o(0, -1.62, 0.4, 0.38);
      break;
    case "bow":
      x.moveTo(-1.2, 3.1); x.bezierCurveTo(-1.55, 1.4, -1.5, -1.38, 0, -1.38); x.bezierCurveTo(1.5, -1.38, 1.55, 1.4, 1.2, 3.1); x.quadraticCurveTo(0, 2.7, -1.2, 3.1);
      x.moveTo(0, -0.75); x.quadraticCurveTo(-1.0, -1.75, -1.45, -1.15); x.quadraticCurveTo(-1.5, -0.35, 0, -0.75); x.quadraticCurveTo(1.0, -1.75, 1.45, -1.15); x.quadraticCurveTo(1.5, -0.35, 0, -0.75);
      break;
    default:
      o(0, 0, 0.98, 1.16); o(-1.0, 0.2, 0.2, 0.32); o(1.0, 0.2, 0.2, 0.32);
  }
}

/** A few loose lines inside the hair and coat, so a silhouette still looks drawn. */
function details(x: Ctx, hair: Hair) {
  x.beginPath();
  if (hair === "suit" || hair === "suit2") {
    x.moveTo(-0.75, 1.7); x.quadraticCurveTo(0, 2.25, 0.75, 1.7); x.moveTo(0, 2.1); x.lineTo(0, 7);
  } else if (hair === "cap") {
    x.moveTo(-1.02, -0.18); x.quadraticCurveTo(0, -0.02, 1.02, -0.18); x.moveTo(-0.62, -1.1); x.quadraticCurveTo(-0.72, -0.6, -0.62, -0.2);
  } else if (hair === "beanie") {
    x.moveTo(-1.08, -0.42); x.quadraticCurveTo(0, -0.24, 1.08, -0.42);
  } else {
    const down = hair === "long" ? 3.2 : hair === "wave" || hair === "bow" ? 2.3 : hair === "bob" ? 0.9 : 0.5;
    x.moveTo(-0.3, -1.05); x.quadraticCurveTo(-1.15, -0.5, -1.02, down * 0.8);
    x.moveTo(-0.05, -0.7); x.quadraticCurveTo(-0.5, 0.2, -0.38, down);
    x.moveTo(0.42, -0.95); x.quadraticCurveTo(1.0, -0.3, 0.82, down * 0.7);
  }
  x.stroke();
}

function person(hair: Hair, u: number, dark: string, inkColor: string, rimA: string, rimB: string, pack: boolean): Sprite {
  const [c, x] = canvas(u * 7, u * 9.4);
  x.translate(c.width / 2, u * 2.5); x.scale(u, u);
  const shape = (draw: (c: Ctx, h: Hair) => void, fill: string) => {
    // Rim light first, then the dark shape slightly lower: a thin bright edge stays on top.
    x.save();
    x.beginPath(); draw(x, hair);
    const g = x.createLinearGradient(-1.8, 0, 1.8, 0);
    g.addColorStop(0, rimA); g.addColorStop(0.42, rgba(mix(rimA, rimB, 0.5), 0.5)); g.addColorStop(1, rimB);
    x.fillStyle = g; x.fill(); x.clip();
    x.translate(0, 0.13); x.scale(0.965, 1);
    x.beginPath(); draw(x, hair); x.fillStyle = fill; x.fill();
    // The rim is stage light from above: it fades down the back.
    x.translate(0, -0.13);
    const d = x.createLinearGradient(0, -0.6, 0, 3.4);
    d.addColorStop(0, rgba(fill, 0)); d.addColorStop(1, rgba(fill, 0.92)); x.fillStyle = d; x.fillRect(-4, -4, 8, 12);
    x.restore();
  };
  shape(body, dark);
  if (pack) {
    x.fillStyle = inkColor;
    x.beginPath(); x.moveTo(-1.5, 2.5); x.quadraticCurveTo(0, 1.8, 1.5, 2.5); x.lineTo(1.7, 7); x.lineTo(-1.7, 7); x.fill();
    x.strokeStyle = rgba(rimA, 0.35); x.lineWidth = 0.07; x.beginPath(); x.moveTo(-1.5, 2.55); x.quadraticCurveTo(0, 1.85, 1.5, 2.55); x.stroke();
  }
  shape(head, inkColor);
  x.strokeStyle = rgba(mix(dark, rimB, 0.3), 0.5); x.lineWidth = 0.055; x.lineCap = "round";
  details(x, hair);
  return c;
}

/** A raised arm. The pivot (the shoulder) is at the bottom centre of the sprite. */
function arm(kind: "stick" | "phone" | "fist", u: number, dark: string, rim: string, color: string, screen: string[]): Sprite {
  const [c, x] = canvas(u * 3.6, u * 8);
  x.translate(c.width / 2, c.height); x.scale(u, u);
  if (kind === "stick") {
    // Our lightstick: a clear globe with the horned star inside, on a dark handle.
    x.fillStyle = "#1a1330"; x.strokeStyle = rgba(rim, 0.6); x.lineWidth = 0.07;
    x.beginPath(); x.roundRect(-0.17, -5.6, 0.34, 1.9, 0.12); x.fill(); x.stroke();
    x.fillStyle = rgba(color, 0.95); x.fillRect(-0.26, -5.78, 0.52, 0.18);
    const g = x.createRadialGradient(0, -6.4, 0.1, 0, -6.4, 0.74);
    g.addColorStop(0, mix(color, "#ffffff", 0.3)); g.addColorStop(0.6, color); g.addColorStop(1, mix(color, "#201040", 0.35));
    x.fillStyle = g; x.beginPath(); x.arc(0, -6.4, 0.7, 0, TAU); x.fill();
    x.strokeStyle = mix(color, "#ffffff", 0.7); x.lineWidth = 0.07; x.stroke();
    hornStar(x, 0, -6.36, 0.44); x.fillStyle = "#fff"; x.fill();
  }
  if (kind === "phone") {
    x.fillStyle = "#0b0716"; x.beginPath(); x.roundRect(-0.66, -6.5, 1.32, 2.4, 0.2); x.fill();
    const g = x.createLinearGradient(0, -6.35, 0, -4.3);
    screen.forEach((s, i) => g.addColorStop(i / (screen.length - 1), s));
    x.fillStyle = g; x.beginPath(); x.roundRect(-0.55, -6.38, 1.1, 2.12, 0.12); x.fill();
    // Three tiny performers on the screen.
    x.fillStyle = "rgba(15,8,32,0.85)";
    for (const [k, s] of [[-0.3, 0.8], [0.3, 0.8], [0, 1]]) { x.beginPath(); x.arc(k, -5.35 - 0.28 * s, 0.13 * s, 0, TAU); x.fill(); x.beginPath(); x.roundRect(k - 0.16 * s, -5.2 - 0.12 * s, 0.32 * s, 0.75, 0.1); x.fill(); }
  }
  const limb = (o: number) => {
    x.beginPath();
    x.moveTo(-0.75 + o, 0); x.bezierCurveTo(-0.8 + o, -1.6, -0.55 + o, -2.6, -0.36 + o, -3.5);
    x.lineTo(-0.42 + o, -4.1); x.bezierCurveTo(-0.5 + o, -4.75, 0.46 + o, -4.85, 0.44 + o, -4.1);
    x.lineTo(0.36 + o, -3.5); x.bezierCurveTo(0.55 + o, -2.6, 0.8 + o, -1.6, 0.75 + o, 0); x.closePath();
  };
  const edge = x.createLinearGradient(0, -4.6, 0, -0.8);
  edge.addColorStop(0, rim); edge.addColorStop(0.45, mix(dark, rim, 0.5)); edge.addColorStop(1, dark);
  limb(0); x.fillStyle = edge; x.fill(); x.save(); x.clip(); x.translate(0.07, 0.1); limb(0); x.fillStyle = dark; x.fill(); x.restore();
  x.strokeStyle = rgba(rim, 0.45); x.lineWidth = 0.05;
  x.beginPath(); x.moveTo(-0.46, -3.35); x.quadraticCurveTo(0, -3.15, 0.46, -3.35); x.stroke();
  return c;
}

/** A round table with papers, a glass and a small lamp, for the investors of the December showcase. */
function table(u: number, dark: string, rim: string): Sprite {
  const [c, x] = canvas(u * 9, u * 5);
  x.translate(c.width / 2, u * 2.4); x.scale(u, u);
  x.fillStyle = mix(dark, "#000000", 0.35); x.fillRect(-0.3, 0, 0.6, 3);
  x.fillStyle = rgba(rim, 0.55); x.beginPath(); x.ellipse(0, 0, 4.1, 0.92, 0, 0, TAU); x.fill();
  const g = x.createRadialGradient(0.4, -0.1, 0.1, 0.4, 0, 4);
  g.addColorStop(0, "#8a5a4c"); g.addColorStop(0.4, "#3b2440"); g.addColorStop(1, dark);
  x.fillStyle = g; x.beginPath(); x.ellipse(0, 0.07, 4.05, 0.88, 0, 0, TAU); x.fill();
  x.fillStyle = "rgba(235,225,245,0.55)";
  for (const [px, a] of [[-1.9, -0.12], [-1.3, 0.14]]) { x.save(); x.translate(px, -0.05); x.scale(1, 0.32); x.rotate(a); x.fillRect(-0.55, -0.7, 1.1, 1.4); x.restore(); }
  x.strokeStyle = "rgba(255,255,255,0.55)"; x.lineWidth = 0.06;
  x.beginPath(); x.moveTo(1.75, -1.0); x.lineTo(1.85, -0.1); x.lineTo(2.25, -0.1); x.lineTo(2.35, -1.0); x.stroke();
  // Lamp
  x.fillStyle = "#2a1a30"; x.fillRect(0.32, -0.9, 0.16, 0.95);
  x.fillStyle = "#ffd9a0"; x.beginPath(); x.moveTo(-0.15, -0.8); x.lineTo(0.1, -1.6); x.lineTo(0.7, -1.6); x.lineTo(0.95, -0.8); x.fill();
  return c;
}

type Fan = { x: number; y: number; u: number; body: number; flip: number; phase: number; row: number; arm: -1 | 0 | 1 | 2 | 3 | 4; side: number; need: number; vigor: number; join: number };

export function createCrowd(venue: Venue, pal: Palette, L: Layout, dpr: number) {
  const r = seeded(venue === "street" ? 21 : venue === "showcase" ? 34 : 58);
  const U = L.unit;
  // Far to near: small and hazy at the edge of the stage, big and dark next to the camera.
  const all = [
    { u: U * 0.46, y: L.base - L.ph * 0.035, shade: 0.5, gap: 2.5 },
    { u: U * 0.62, y: L.base + L.H * 0.006, shade: 0.36, gap: 2.8 },
    { u: U * 0.86, y: L.base + L.H * 0.036, shade: 0.18, gap: 3.1 },
    { u: U * 1.32, y: L.base + L.H * (L.portrait ? 0.115 : 0.125), shade: 0.03, gap: 3.9 },
  ];
  const rows = venue === "hall" ? all : venue === "street" ? all.slice(1) : all.slice(1, 3);
  const last = rows.length - 1;
  const kinds: Hair[] = venue === "street" ? STUDENTS : FANS;
  const q = Math.min(2, dpr);
  const bodies = rows.map((row) => {
    const dark = mix(mix("#0d0820", pal.ambient, 0.35), pal.haze[0], row.shade * 0.55);
    const ink = mix("#080412", pal.haze[0], row.shade * 0.42);
    const near = row.u > U ? 0.42 : 0.78;
    return kinds.map((k, j) => person(k, row.u * q, dark, ink, mix("#1a1030", pal.rims[0], near), mix("#1a1030", pal.rims[1], near), venue === "street" && j % 3 === 0));
  });
  const arms = rows.map((row) => {
    const dark = mix("#0d0820", pal.haze[0], row.shade * 0.5);
    const rim = mix(dark, pal.rims[0], 0.55);
    return [
      ...pal.sticks.map((c) => arm("stick", row.u * q, dark, rim, c, [])),
      arm("phone", row.u * q, dark, rim, "#ffffff", [mix(pal.led[1], "#ffffff", 0.1), pal.led[2], mix(pal.led[3], "#ffffff", 0.25)]),
      arm("fist", row.u * q, dark, rim, "#ffffff", []),
    ];
  });
  const lights = pal.sticks.map((c) => glow(c, 96, 0.35));
  const phoneLight = glow("#dfe9ff", 96, 0.3);
  const lampLight = glow("#ffb066", 128, 0.2);

  const fans: Fan[] = [];
  rows.forEach((row, i) => {
    const step = row.u * row.gap;
    const n = Math.ceil((L.W * 1.16) / step);
    for (let k = 0; k <= n; k++) {
      const px = -L.W * 0.08 + k * step + (r() - 0.5) * step * 0.4 + (i % 2) * step * 0.5;
      const e = Math.abs(px / L.W - 0.5) * 2;
      // The audience closes around the stage: a little higher at the sides.
      const curve = (venue === "street" ? 0.075 : 0.03) * L.H * Math.min(1.3, e * e);
      if (venue === "showcase" && i === 1 && r() < 0.35) continue;
      const kind = r();
      const raises = venue === "street" ? kind < 0.62 : venue === "showcase" ? kind < 0.45 : kind < (i === last ? 0.5 : 0.78);
      const armKind = !raises ? -1 : venue === "street" ? (kind < 0.42 ? 3 : 4) : venue === "showcase" ? (kind < 0.22 ? 3 : (Math.floor(r() * 3) as 0 | 1 | 2)) : kind < 0.1 ? 3 : (Math.floor(r() * 3) as 0 | 1 | 2);
      fans.push({
        x: px, y: row.y - curve + (r() - 0.5) * row.u * 0.9, u: row.u, body: Math.floor(r() * kinds.length), flip: r() < 0.5 ? -1 : 1, phase: r(), row: i,
        arm: armKind as Fan["arm"], side: r() < 0.5 ? -1 : 1, need: venue === "street" && armKind === 3 ? r() * 0.55 : 0.04 + r() * 0.86, vigor: 0.6 + r() * 0.7,
        // In the street the circle fills up as the song convinces people to stop.
        join: venue === "street" && i < last && r() < 0.42 ? 0.2 + r() * 0.6 : 0,
      });
    }
  });

  // Investors at their tables (seen from behind, in shadow).
  const suits = venue !== "showcase" ? [] : (["suit", "suit2"] as Hair[]).map((k) => person(k, U * 1.2 * q, "#0c0719", "#07040f", mix("#0c0719", pal.rims[0], 0.9), mix("#0c0719", pal.rims[1], 0.9), false));
  const desk = venue !== "showcase" ? null : table(U * 1.2 * q, "#120a22", pal.rims[0]);
  const tables: { x: number; y: number; phase: number }[] = [];
  if (venue === "showcase") {
    const n = L.portrait ? 2 : Math.max(3, Math.round(L.W / (U * 13)));
    for (let k = 0; k < n; k++) tables.push({ x: L.W * ((k + 0.5) / n), y: L.base + L.H * (0.115 + 0.03 * (k % 2)), phase: r() });
  }

  const back = bodies[0][0], iw = back.width / (rows[0].u * q), ih = back.height / (rows[0].u * q);

  function drawFan(x: Ctx, f: Fan, b: number, hype: number, style: Palette["style"], camX: number, calm: boolean, glowOnly: boolean) {
    if (f.join > hype) return;
    const u = f.u, move = calm ? 0 : (0.3 + hype * 0.9) * f.vigor;
    const beat = b + f.phase * 0.22;
    const hop = style === "ballad" ? 0 : -Math.abs(Math.sin(beat * Math.PI)) * 0.34 * move;
    const sway = Math.sin(beat * Math.PI * (style === "ballad" ? 0.25 : 0.5) + (f.x / L.W) * 2.4);
    const px = f.x - camX * (0.5 + f.row * 0.35) + sway * u * 0.22 * move, py = f.y + hop * u;
    if (f.arm >= 0) {
      const up = Math.min(1, Math.max(0, (hype - f.need) * 5 + (f.arm === 3 ? 0.6 : 0)));
      if (up > 0.02) {
        const a = sway * (style === "ballad" ? 0.24 : 0.17) * (calm ? 0 : 0.5 + move) + f.side * 0.1;
        const sx = px + f.side * u * 1.35, sy = py + u * (2.2 + (1 - up) * 5.5) + (style === "ballad" ? 0 : hop * u * 0.8);
        const armX = u * 3.6, armY = u * 8;
        const s = Math.sin(a), c = Math.cos(a);
        if (!glowOnly) {
          x.save(); x.translate(sx, sy); x.rotate(a);
          x.drawImage(arms[f.row][f.arm], -armX / 2, -armY, armX, armY);
          x.restore();
        } else if (f.arm < 4) {
          const h = f.arm === 3 ? 5.4 : 6.4;
          const gx = sx + s * h * u, gy = sy - c * h * u;
          const size = u * (f.arm === 3 ? 4.2 : 5.6) * (0.92 + (calm ? 0 : 0.14 * Math.exp(-3 * (b - Math.floor(b)))));
          x.globalAlpha = (f.arm === 3 ? 0.42 : 0.42) * up;
          x.drawImage(f.arm === 3 ? phoneLight : lights[f.arm], gx - size / 2, gy - size / 2, size, size);
        }
      }
    }
    if (glowOnly) return;
    x.save(); x.translate(px, py); x.scale(f.flip, 1);
    x.drawImage(bodies[f.row][f.body], (-iw / 2) * u, -2.5 * u, iw * u, ih * u);
    x.restore();
  }

  return {
    /** rowMax: 2 = everyone; lower numbers drop the back rows on slow phones. */
    draw(x: Ctx, b: number, hype: number, camX: number, calm: boolean, skipBack: boolean) {
      for (let row = skipBack ? 1 : 0; row < rows.length; row++) {
        for (let i = 0; i < fans.length; i++) if (fans[i].row === row) drawFan(x, fans[i], b, hype, pal.style, camX, calm, false);
        x.globalCompositeOperation = "lighter";
        for (let i = 0; i < fans.length; i++) if (fans[i].row === row) drawFan(x, fans[i], b, hype, pal.style, camX, calm, true);
        x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      }
      if (desk) {
        const u = U * 1.2;
        for (let k = 0; k < tables.length; k++) {
          const T = tables[k], px = T.x - camX * 1.2;
          x.drawImage(desk, px - u * 4.5, T.y - u * 1.1, u * 9, u * 5);
          x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.6;
          x.drawImage(lampLight, px + u * 0.35 - u * 3.4, T.y - u * 3.4, u * 6.8, u * 6.8);
          x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
          for (let j = -1; j <= 1; j += 2) {
            const nod = calm ? 0 : Math.max(0, hype - 0.35) * Math.sin((b + T.phase + j * 0.2) * Math.PI) * 0.12;
            const w = suits[0].width / (u * q) * u, h = suits[0].height / (u * q) * u;
            x.drawImage(suits[(k + (j + 1) / 2) % 2], px + j * u * 2.75 - w / 2, T.y - u * 0.9 + nod * u, w, h);
          }
        }
      }
    },
  };
}
export type Crowd = ReturnType<typeof createCrowd>;

/**
 * A rehearsal: rows of empty seats, and in the middle of them the table of whoever watches, with a small lamp and a
 * laptop. Everything stands still, so it is a single picture and costs less than the audience.
 */
export function createSeats(pal: Palette, L: Layout, dpr: number): Crowd {
  const q = Math.min(1.6, dpr), U = L.unit, w = L.W * 1.16, top = L.base - L.ph * 0.02, [c, x] = canvas(w * q, (L.H - top + 4) * q);
  x.scale(q, q);
  const rows = [{ u: U * 0.6, y: L.H * 0.012 + top, shade: 0.42 }, { u: U * 0.84, y: top + L.H * 0.05, shade: 0.26 }, { u: U * 1.2, y: top + L.H * 0.105, shade: 0.12 }, { u: U * 1.8, y: top + L.H * 0.185, shade: 0.04 }];
  rows.forEach(({ u, y, shade }, i) => {
    const dark = mix(mix("#0d0820", pal.ambient, 0.4), pal.haze[0], shade * 0.6), rim = mix(dark, pal.rims[0], i > 2 ? 0.34 : 0.62), step = u * 3.05, n = Math.ceil(w / step) + 1;
    // The floor between two rows is darker than the seats.
    const floor = x.createLinearGradient(0, y - top, 0, y - top + u * 5); floor.addColorStop(0, rgba(mix(dark, "#000000", 0.6), 0)); floor.addColorStop(0.3, mix(dark, "#000000", 0.62)); floor.addColorStop(1, mix(dark, "#000000", 0.7));
    x.fillStyle = floor; x.fillRect(0, y - top, w, L.H);
    for (let k = 0; k < n; k++) {
      const px = (k + (i % 2 ? 0.5 : 0)) * step - step * 0.5, e = Math.abs((px / w) * 2 - 1), py = y - top - 0.03 * L.H * e * e;
      x.fillStyle = mix(dark, "#000000", 0.4); x.beginPath(); x.roundRect(px - u * 1.5, py + u * 1.5, u * 0.42, u * 3.4, u * 0.2); x.roundRect(px + u * 1.08, py + u * 1.5, u * 0.42, u * 3.4, u * 0.2); x.fill();
      x.fillStyle = rim; x.beginPath(); x.roundRect(px - u * 1.22, py, u * 2.44, u * 4.6, [u * 0.85, u * 0.85, 0, 0]); x.fill();
      const back = x.createLinearGradient(0, py, 0, py + u * 4); back.addColorStop(0, dark); back.addColorStop(1, mix(dark, "#000000", 0.55));
      x.fillStyle = back; x.beginPath(); x.roundRect(px - u * 1.16, py + u * 0.13, u * 2.32, u * 4.6, [u * 0.8, u * 0.8, 0, 0]); x.fill();
      x.strokeStyle = rgba(rim, 0.35); x.lineWidth = Math.max(0.8, u * 0.06); x.beginPath(); x.roundRect(px - u * 0.84, py + u * 0.5, u * 1.68, u * 2.5, u * 0.5); x.stroke();
    }
    if (i !== 1) return;
    // The table of the one who takes notes: away from the rings.
    const tx = w * (L.portrait ? 0.24 : 0.235), ty = y - top + u * 1.4, light = x.createRadialGradient(tx, ty - u * 2, 0, tx, ty - u * 2, u * 9);
    light.addColorStop(0, "rgba(255,196,120,0.5)"); light.addColorStop(0.4, "rgba(255,170,100,0.16)"); light.addColorStop(1, "rgba(255,170,100,0)");
    x.fillStyle = light; x.fillRect(tx - u * 9, ty - u * 11, u * 18, u * 18);
    x.fillStyle = mix(dark, "#000000", 0.3); x.fillRect(tx - u * 4.6, ty, u * 9.2, u * 3);
    x.fillStyle = "#7a4d43"; x.fillRect(tx - u * 4.8, ty - u * 0.24, u * 9.6, u * 0.36);
    x.fillStyle = "#15102a"; x.beginPath(); x.roundRect(tx - u * 0.6, ty - u * 2.1, u * 2.9, u * 1.9, u * 0.16); x.fill(); hornStar(x, tx + u * 0.85, ty - u * 1.15, u * 0.4); x.fillStyle = pal.beams[0]; x.fill();
    x.strokeStyle = "#2b2036"; x.lineWidth = u * 0.2; x.beginPath(); x.moveTo(tx - u * 3.2, ty - u * 0.2); x.lineTo(tx - u * 3.3, ty - u * 2.2); x.lineTo(tx - u * 2.2, ty - u * 3.1); x.stroke();
    x.fillStyle = "#ffd9a0"; x.beginPath(); x.moveTo(tx - u * 2.7, ty - u * 3.4); x.lineTo(tx - u * 1.7, ty - u * 3); x.lineTo(tx - u * 1.5, ty - u * 2.1); x.lineTo(tx - u * 2.9, ty - u * 2.7); x.fill();
    x.fillStyle = "#e9e2f5"; x.fillRect(tx + u * 2.9, ty - u * 0.42, u * 1.3, u * 0.2);
  });
  return { draw: (to, _b, _hype, camX) => { to.drawImage(c, -L.W * 0.08 - camX, top, w, L.H - top + 4); } };
}
