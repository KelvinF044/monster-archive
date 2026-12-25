import type { SectionId } from "../contract.ts";
import { conceptWall } from "./led-concept.ts";
import { mix, rgb, rgba, type Palette } from "./palette.ts";
import { canvas, glow, hornStar, scratch, seeded, type Sprite } from "./sprites.ts";

/**
 * The LED wall. Its graphics are drawn small (about 300 px wide) and blown up behind the performers,
 * which is cheap and looks like a real wall of lamps. Each style has its own world: a rising moon for
 * the ballad, a neon tunnel for dance, halftone and colour blocks for hip-hop. In the killing part the
 * wall shows the live close-up of the performer who owns it.
 */
export type LedState = {
  /** Song time and position in beats (both keep going up). */
  t: number;
  b: number;
  section: SectionId;
  /** Beats since the section began. */
  since: number;
  hype: number;
  /** Two-colour live picture for the killing part. */
  live: Sprite | null;
  /** Where the face is in `live`, 0..1. */
  faceX: number;
  faceY: number;
  /** 0..1 at the end of the show. */
  end: number;
  calm: boolean;
};

const TAU = Math.PI * 2;
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** Two-colour version of a cutout: ink in the shadows, the palette in the light. */
export function duotone(img: CanvasImageSource, w: number, h: number, pal: Palette): Sprite {
  const [c, x] = scratch(w, h);
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h);
  const stops = [rgb(pal.led[0]), rgb(pal.led[1]), rgb(pal.led[2]), rgb(pal.led[3]), rgb(pal.led[4])];
  for (let i = 0; i < d.data.length; i += 4) {
    const l = (d.data[i] * 0.35 + d.data[i + 1] * 0.5 + d.data[i + 2] * 0.15) / 255;
    const k = Math.min(3.999, Math.max(0, (l * 1.1 - 0.02) * 4));
    const j = Math.floor(k), f = k - j;
    for (let q = 0; q < 3; q++) d.data[i + q] = stops[j][q] + (stops[j + 1][q] - stops[j][q]) * f;
  }
  x.putImageData(d, 0, 0);
  return c;
}

export function createLed(pal: Palette, w: number, h: number) {
  const [wall, x] = canvas(w, h);
  const [ink, deep, mid, bright, light] = pal.led;
  const r = seeded(77);
  const cx = w / 2, cy = h * 0.46, big = Math.max(w, h), low = Math.min(w, h);

  const back = x.createLinearGradient(0, 0, pal.style === "ballad" ? 0 : w, h);
  back.addColorStop(0, ink);
  back.addColorStop(0.45, deep);
  back.addColorStop(0.8, mix(deep, mid, 0.6));
  back.addColorStop(1, pal.style === "ballad" ? bright : mid);
  const veil = x.createLinearGradient(0, 0, 0, h);
  veil.addColorStop(0, rgba(ink, 0.75));
  veil.addColorStop(0.5, rgba(ink, 0));
  veil.addColorStop(1, rgba(ink, 0.2));

  const sun = glow(bright, 256, 0.75);
  const halo = glow(mid, 256, 0.1);
  const cool = glow(light, 128, 0.5);
  const stars = Array.from({ length: 46 }, () => [r() * w, r() * h * 0.8, 0.4 + r() * 1.1, r() * TAU] as const);
  const bars = Array.from({ length: 25 }, () => [r() * TAU, 0.6 + r() * 1.5] as const);

  // Moon disc with a soft painted shade.
  const [moon, mx] = canvas(128, 128);
  const mg = mx.createRadialGradient(52, 46, 6, 64, 64, 62);
  mg.addColorStop(0, "#fffaf0"); mg.addColorStop(0.55, light); mg.addColorStop(1, bright);
  mx.fillStyle = mg; mx.beginPath(); mx.arc(64, 64, 62, 0, TAU); mx.fill();
  mx.fillStyle = rgba(mid, 0.12);
  for (const [a, b, c] of [[44, 78, 13], [82, 52, 9], [74, 92, 7], [38, 44, 6]]) { mx.beginPath(); mx.ellipse(a, b, c, c * 0.8, 0.4, 0, TAU); mx.fill(); }

  const rays = (n: number, turn: number, color: string, alpha: number, len: number) => {
    x.save();
    x.translate(cx, cy); x.rotate(turn);
    x.fillStyle = color; x.globalAlpha = alpha;
    x.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, s = (Math.PI / n) * 0.52;
      x.moveTo(0, 0); x.lineTo(Math.cos(a - s) * len, Math.sin(a - s) * len); x.lineTo(Math.cos(a + s) * len, Math.sin(a + s) * len);
    }
    x.fill();
    x.restore();
    x.globalAlpha = 1;
  };
  /** Slanted stripes that slide. The red wall of hip hop uses them: red rays around a centre read as the Rising Sun flag. */
  const slants = (shift: number, color: string, alpha: number) => {
    const gap = w / 5, wide = gap * 0.4, lean = h * 0.45;
    x.fillStyle = color; x.globalAlpha = alpha;
    x.beginPath();
    for (let at = (shift % 1) * gap - gap - lean; at < w; at += gap) { x.moveTo(at + lean, 0); x.lineTo(at + lean + wide, 0); x.lineTo(at + wide, h); x.lineTo(at, h); x.closePath(); }
    x.fill();
    x.globalAlpha = 1;
  };
  const stamp = (s: Sprite, px: number, py: number, size: number, alpha: number) => {
    x.globalAlpha = Math.min(1, Math.max(0, alpha));
    x.drawImage(s, px - size / 2, py - size / 2, size, size);
    x.globalAlpha = 1;
  };
  const line = (color: string, width: number, alpha: number) => { x.strokeStyle = color; x.lineWidth = width; x.globalAlpha = alpha; };

  /* ---------------------------------------------------------------- */

  function ballad(s: LedState, power: number, pulse: number) {
    for (const [px, py, sz, ph] of stars) {
      x.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(s.t * 0.7 + ph));
      x.fillStyle = light; x.fillRect(px, py, sz, sz);
    }
    x.globalAlpha = 1;
    const rise = s.section === "intro" ? ease(s.since / 8) * 0.35 : s.section === "verse" ? 0.35 + ease(s.since / 24) * 0.25 : s.section === "outro" ? 0.7 : 1;
    const my = h * (0.86 - rise * 0.42), mr = low * (0.2 + rise * 0.12);
    x.globalCompositeOperation = "lighter";
    stamp(sun, cx, my, mr * 6.4, 0.5 + 0.12 * pulse);
    // Rings that leave the moon every two beats.
    for (let i = 0; i < 4; i++) {
      const k = ((((s.b / 2 + i) % 4) + 4) % 4) / 4; // the count-in has negative beats
      line(light, 1 + (1 - k) * 1.6, (1 - k) * 0.34 * power);
      x.beginPath(); x.arc(cx, my, mr * (1.1 + k * 3.2), 0, TAU); x.stroke();
    }
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    x.drawImage(moon, cx - mr, my - mr, mr * 2, mr * 2);
    // Silk ribbons of light in the chorus.
    if (power > 0.45) {
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        const yy = h * (0.2 + i * 0.13);
        line(i % 2 ? mid : i === 2 ? light : bright, h * (0.05 + 0.02 * Math.sin(s.t * 0.6 + i)), (power - 0.35) * 0.32);
        x.beginPath();
        for (let q = 0; q <= 14; q++) {
          const u = q / 14;
          const py = yy + Math.sin(u * 5 + s.t * (0.5 + i * 0.09) + i * 1.7) * h * 0.09 + Math.sin(u * 11 - s.t * 0.8 + i) * h * 0.025;
          if (q) x.lineTo(u * w, py); else x.moveTo(0, py);
        }
        x.stroke();
      }
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    }
    // Hills in front of the moon.
    for (let i = 0; i < 3; i++) {
      x.fillStyle = [mix(mid, deep, 0.35), mix(deep, mid, 0.18), mix(ink, deep, 0.55)][i];
      x.beginPath(); x.moveTo(0, h);
      for (let q = 0; q <= 16; q++) {
        const u = q / 16;
        x.lineTo(u * w, h * (0.74 + i * 0.09) - Math.sin(u * (5 + i * 2) + i * 2.1 + s.t * 0.03 * (i + 1)) * h * 0.05 - Math.sin(u * 13 + i) * h * 0.012);
      }
      x.lineTo(w, h); x.fill();
    }
  }

  function dance(s: LedState, power: number, pulse: number) {
    // Slow diagonal bands so the wall is never flat.
    x.save();
    x.translate(cx, cy); x.rotate(-0.5);
    for (let i = -6; i < 7; i++) {
      x.globalAlpha = 0.16 + 0.05 * (i & 1);
      x.fillStyle = i % 3 ? mid : light;
      x.fillRect(-big, i * h * 0.24 + ((s.b * 0.12) % 1) * h * 0.24 * 2 - h * 0.05, big * 2, h * (i % 3 ? 0.07 : 0.012));
    }
    x.restore(); x.globalAlpha = 1;
    x.globalCompositeOperation = "lighter";
    stamp(halo, cx, cy, big * 1.3, 0.55 + 0.2 * pulse);
    if (power > 0.75) {
      rays(12, s.b * 0.09, mid, 0.42, big);
      rays(12, -s.b * 0.05 + 0.13, bright, 0.2, big);
    }
    if (power > 0.3) {
      // Neon tunnel of our star.
      const speed = s.section === "pre" ? 0.25 + ease(s.since / 8) * 0.35 : 0.25;
      for (let i = 0; i < 7; i++) {
        const k = (((s.b * speed + i) % 7) + 7) % 7 / 7;
        const size = low * (0.04 + k * k * 1.5);
        line(i % 3 === 0 ? light : i % 3 === 1 ? bright : mid, 1 + k * 4.5, Math.min(1, k * 3) * (1 - k * 0.55) * (0.55 + power * 0.45));
        hornStar(x, cx, cy + size * 0.06, size, Math.sin(s.b * 0.1 + i) * 0.08);
        x.stroke();
      }
      x.globalAlpha = 1;
    }
    // Equaliser, mirrored from the centre.
    const n = bars.length, bw = w / (n * 2 - 1);
    for (let i = 0; i < n; i++) {
      const [ph, sp] = bars[i];
      const near = 1 - i / n;
      const v = (0.12 + 0.5 * near * Math.abs(Math.sin(s.b * Math.PI * 0.5 * sp + ph)) + 0.28 * near * pulse) * (0.35 + power * 0.5);
      const bh = h * v * 0.62;
      x.fillStyle = i % 4 === 0 ? light : i % 2 ? bright : mid;
      x.globalAlpha = 0.42 + 0.3 * near;
      x.fillRect(cx + i * bw - bw * 0.36, h - bh, bw * 0.72, bh);
      if (i) x.fillRect(cx - i * bw - bw * 0.36, h - bh, bw * 0.72, bh);
    }
    x.globalAlpha = 1;
    if (power > 0.75) {
      const size = low * (0.29 + 0.03 * pulse);
      stamp(sun, cx, cy, size * 4.2, 0.5 + 0.2 * pulse);
      x.globalCompositeOperation = "source-over";
      hornStar(x, cx, cy + size * 0.06, size, Math.sin(s.b * Math.PI * 0.25) * 0.09);
      x.fillStyle = "#fff"; x.globalAlpha = 0.94; x.fill();
      hornStar(x, cx, cy + size * 0.06, size * 0.74, Math.sin(s.b * Math.PI * 0.25) * 0.09);
      x.fillStyle = bright; x.fill();
      x.globalAlpha = 1;
    }
    x.globalCompositeOperation = "source-over";
  }

  function hiphop(s: LedState, power: number, pulse: number) {
    // Colour blocks that slide into a new place on each bar.
    const bar = Math.floor(s.b / 4), move = ease(((s.b % 4) / 4) * 3.2);
    const cols = 5, rows = 3;
    for (let i = 0; i < 6; i++) {
      const hash = (q: number) => Math.abs(Math.sin((q + i * 7.13) * 91.7)) ;
      const from = hash(bar), to = hash(bar + 1);
      const u = from + (to - from) * move;
      const gx = Math.floor(from * cols) + (Math.floor(to * cols) - Math.floor(from * cols)) * move;
      const gy = i % rows;
      x.fillStyle = [mid, bright, deep, mid, light, deep][i];
      x.globalAlpha = (i === 4 ? 0.5 : 0.62) * (0.25 + power * 0.7);
      x.fillRect((gx / cols) * w, (gy / rows) * h, (w / cols) * (1 + Math.round(u * 2)), h / rows);
    }
    x.globalAlpha = 1;
    if (power > 0.75) { slants(s.b * 0.12, light, 0.16); slants(s.b * 0.12 + 0.5, ink, 0.34); }
    // Halftone: dots that breathe with the beat along a diagonal.
    const step = w / 26;
    x.fillStyle = ink; x.globalAlpha = 0.85;
    x.beginPath();
    for (let j = 0; j * step * 0.86 < h + step; j++) {
      for (let i = 0; i < 27; i++) {
        const px = i * step + (j % 2) * step * 0.5, py = j * step * 0.86;
        const wave = 0.5 + 0.5 * Math.sin((px / w) * 4 - (py / h) * 3 - s.b * 0.8);
        const rr = step * (0.06 + 0.5 * wave * (0.75 - 0.2 * power - 0.12 * pulse));
        x.moveTo(px + rr, py); x.arc(px, py, rr, 0, TAU);
      }
    }
    x.fill(); x.globalAlpha = 1;
    if (power > 0.3) {
      const size = low * (0.27 + 0.1 * power + 0.03 * pulse), a = -0.1 + Math.sin(s.b * Math.PI * 0.25) * 0.07;
      x.lineJoin = "round";
      hornStar(x, cx + size * 0.07, cy + size * 0.14, size, a);
      x.fillStyle = ink; x.fill(); line(ink, size * 0.16, 1); x.stroke();
      hornStar(x, cx, cy + size * 0.06, size, a);
      x.fillStyle = bright; x.fill(); line("#fff6dc", size * 0.05, 1); x.stroke();
      hornStar(x, cx, cy + size * 0.07, size * 0.58, a);
      x.fillStyle = mid; x.fill();
      x.globalAlpha = 1;
    }
  }

  const own = pal.concept ? conceptWall(pal.concept, { x, wall, w, h, cx, cy, big, low, colors: pal.led, sun, halo, cool, moon, stars, bars, stamp, line }) : null;

  return {
    canvas: wall,
    draw(s: LedState) {
      const pulse = s.calm ? 0.3 : Math.exp(-3.2 * (s.b - Math.floor(s.b)));
      const base = s.section === "intro" ? 0.1 + 0.25 * ease(s.since / 8) : s.section === "verse" ? 0.42 : s.section === "pre" ? 0.5 + 0.22 * ease(s.since / 8)
        : s.section === "outro" ? 0.4 : 1;
      const power = Math.max(base * (0.72 + 0.28 * s.hype), s.end);
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      x.fillStyle = back; x.fillRect(0, 0, w, h);
      if (own) own(s, power, pulse);
      else if (pal.style === "ballad") ballad(s, power, pulse);
      else if (pal.style === "dance") dance(s, power, pulse);
      else hiphop(s, power, pulse);

      // Live picture: the performer of the killing part, huge, in the colours of the song.
      if (s.section === "killing" && s.live) {
        const k = ease(s.since / 1.5);
        x.fillStyle = ink; x.globalAlpha = 0.42 * k; x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = "lighter";
        if (pal.style !== "hiphop" && pal.concept !== "rebel") rays(14, s.b * 0.03, bright, 0.14 * k, big);
        stamp(sun, cx, cy, big * 1.1, 0.3 * k);
        x.globalCompositeOperation = "source-over";
        const zoom = (1.5 + s.since * 0.012) * (h / s.live.height) * (w < h ? 0.95 : 1.15);
        const lw = s.live.width * zoom, lh = s.live.height * zoom;
        const slide = (1 - k) * w * 0.2;
        // Placed to the side so the wall never repeats what is right in front of it.
        for (const [dx, a, flip] of w > h ? [[-0.29, 1, 1], [0.29, 1, -1]] as const : [[-0.2, 0.95, 1]] as const) {
          x.save();
          x.globalAlpha = a * k;
          x.translate(cx + w * dx - slide * flip, h * 0.5);
          x.scale(flip, 1);
          x.drawImage(s.live, -s.faceX * lw, -s.faceY * lh, lw, lh);
          x.restore();
        }
        x.globalAlpha = 1;
      }
      if (s.section === "intro" || s.section === "outro") {
        x.fillStyle = ink; x.globalAlpha = s.section === "intro" ? 0.62 * (1 - ease(s.since / 8)) : 0.3 * (1 - s.end); x.fillRect(0, 0, w, h); x.globalAlpha = 1;
      }
      if (s.end > 0) {
        x.globalCompositeOperation = "lighter";
        stamp(sun, cx, cy, big * 1.5, 0.5 * s.end); stamp(cool, cx, cy, low * 0.9, 0.5 * s.end);
        x.globalCompositeOperation = "source-over";
      }
      x.fillStyle = veil; x.fillRect(0, 0, w, h);
    },
  };
}
export type Led = ReturnType<typeof createLed>;
