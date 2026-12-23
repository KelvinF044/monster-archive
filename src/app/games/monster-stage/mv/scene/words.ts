import type { Concept } from "../../debut.ts";
import { rgba } from "../../stage/scene/palette.ts";
import { hornStar } from "../../stage/scene/sprites.ts";
import type { Film, FilmLine } from "../contract.ts";
import { clamp, ease, FILM_LOOK, hash, out3, type FilmLook } from "./look.ts";

/**
 * Everything that is written on the film. One hand for each concept: engraved (elegant), torn strips (rebel), stickers
 * (colorful), a poster of the seventies (retro), handwriting that glows (dreamy). The words of the song come in as they are sung.
 */
type Ctx = CanvasRenderingContext2D;
export type Fonts = { display: string; hand: string; serif: string; body: string };
/** The page's own fonts: next/font gives them another name, kept in a CSS variable. `hand`: the handwriting of the album, when it is loaded. */
export const fontsNow = (hand?: string): Fonts => {
  const css = typeof document === "undefined" ? "" : getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  return { display: `${css || "Impact"}, Impact, sans-serif`, hand: `${hand ? `${hand}, ` : ""}"Segoe Script", "Bradley Hand", cursive`, serif: 'Georgia, "Times New Roman", serif', body: "system-ui, sans-serif" };
};
/** The fonts of a film, ready before it is painted. Never waits long. Each one is asked for alone: when the substitute of a font is not in this computer, asking for both fails before the real one arrives. */
export const loadFonts = (...families: string[]) => Promise.race([
  Promise.all(families.map((v) => document.fonts?.load(`${v.includes("Caveat") ? 700 : 400} 40px ${v.split(",")[0]}`).catch(() => undefined))),
  new Promise((r) => { setTimeout(r, 3000); }),
]);
const fontOf = (c: Concept, f: Fonts, size: number) => (c === "elegant" ? `italic 400 ${size}px ${f.serif}` : c === "dreamy" ? `700 ${size}px ${f.hand}` : `400 ${size}px ${f.display}`);
const up = (c: Concept, s: string) => (c === "rebel" || c === "retro" ? s.toUpperCase() : s);

/** Breaks a line in rows that fit, and says the size: never cut, never more than `rows`. */
function rowsOf(x: Ctx, words: string[], max: number, size: number, rows: number, font: (n: number) => string, gap = 0.26): { rows: { w: string; x: number }[][]; size: number; widths: number[] } {
  for (let n = size; ; n -= Math.max(1, size * 0.05)) {
    x.font = font(n);
    const space = n * gap, out: { w: string; x: number }[][] = [[]], widths: number[] = [];
    let at = 0;
    for (const w of words) { const wide = x.measureText(w).width; if (at > 0 && at + wide > max) { widths.push(at - space); out.push([]); at = 0; } out[out.length - 1].push({ w, x: at }); at += wide + space; }
    widths.push(at - space);
    if ((out.length <= rows && Math.max(...widths) <= max) || n < size * 0.42) {
      // No word alone in the last row: the same number of rows, as even as they can be.
      if (out.length > 1 && widths[out.length - 1] < max * 0.55 && max > n * 4) { const even = rowsOf(x, words, max * 0.82, n, out.length, () => font(n), gap); if (even.rows.length === out.length && even.size === n) return even; }
      return { rows: out, size: n, widths };
    }
  }
}

const rough = (x: Ctx, x0: number, y0: number, w: number, h: number, seed: number) => {
  // A strip of torn paper.
  x.beginPath(); const n = 9;
  for (let i = 0; i <= n; i++) x.lineTo(x0 + (i / n) * w, y0 + (hash(seed + i) - 0.5) * h * 0.13);
  for (let i = n; i >= 0; i--) x.lineTo(x0 + (i / n) * w + (hash(seed + i, 4) - 0.5) * h * 0.1, y0 + h + (hash(seed + i, 2) - 0.5) * h * 0.13);
  x.closePath();
};

/** The words of the song. `y`: middle of the text. */
export function drawLine(x: Ctx, concept: Concept, f: Fonts, line: FilmLine, t: number, W: number, H: number, y: number, beatPulse: number) {
  const p = FILM_LOOK[concept], U = Math.min(W, H), tall = H > W, k = (t - line.start) / Math.max(0.2, line.end - line.start), words = up(concept, line.text).split(" "), leave = clamp((line.end + 0.24 - t) / 0.24);
  if (k < 0 || leave <= 0) return;
  const base = U * (concept === "dreamy" ? 0.082 : concept === "elegant" ? 0.062 : 0.074) * (tall ? 1.02 : 1), max = W * (tall ? 0.86 : 0.74), font = (n: number) => fontOf(concept, f, n);
  const { rows, size, widths } = rowsOf(x, words, max, base, 2, font, concept === "elegant" ? 0.34 : 0.28), step = size * (concept === "rebel" ? 1.34 : 1.18), top = y - ((rows.length - 1) * step) / 2;
  x.save(); x.font = font(size); x.textBaseline = "middle"; x.textAlign = "left"; x.lineJoin = "round"; x.globalAlpha = leave;
  let n = 0;
  rows.forEach((row, r) => {
    const left = (W - widths[r]) / 2, ry = top + r * step;
    if (concept === "rebel") {
      // The strip opens with the first word of the row.
      const go = out3((k * words.length * 1.25 - n + 0.6) / 1.1); if (go > 0) { x.save(); x.translate(W / 2, ry); x.rotate(-0.028 + r * 0.02); x.fillStyle = r % 2 ? p.ink : p.hot; rough(x, -widths[r] / 2 - size * 0.4, -size * 0.6, (widths[r] + size * 0.8) * go, size * 1.2, r * 20 + Math.floor(line.start * 10)); x.fill(); x.restore(); }
    }
    for (const { w, x: wx } of row) {
      // Each word when it is sung: the line is over a little before its end.
      const own = clamp((k * 1.18 * words.length - n) / 0.9), i = n; n += 1;
      if (own <= 0) continue;
      const px = left + wx;
      x.save(); x.globalAlpha = leave * Math.min(1, own * 2.4);
      if (concept === "elegant") {
        x.translate(px, ry + (1 - out3(own)) * size * 0.35); x.shadowColor = "rgba(6,12,34,0.9)"; x.shadowBlur = size * 0.3; x.fillStyle = "#fff"; x.fillText(w, 0, 0);
      } else if (concept === "rebel") {
        x.translate(W / 2, ry); x.rotate(-0.028 + r * 0.02); x.translate(px - W / 2, 0); const s = 1 + (1 - out3(own)) * 0.5; x.scale(s, s); x.fillStyle = r % 2 ? p.hot : "#fff"; x.fillText(w, 0, size * 0.04);
      } else if (concept === "colorful") {
        const wide = x.measureText(w).width, s = own < 1 ? 0.5 + out3(own) * 0.62 - ease(own) * 0.12 : 1; x.translate(px + wide / 2, ry - Math.sin(own * Math.PI) * size * 0.3); x.rotate((i % 2 ? 1 : -1) * 0.045); x.scale(s, s);
        x.lineWidth = size * 0.3; x.strokeStyle = p.ink; x.strokeText(w, -wide / 2, 0); x.lineWidth = size * 0.15; x.strokeStyle = "#fff"; x.strokeText(w, -wide / 2, 0); x.fillStyle = p.pop[i % 5]; x.fillText(w, -wide / 2, 0);
      } else if (concept === "retro") {
        x.translate(px, ry); const d = size * 0.055 * out3(own); ["#c22f2f", "#e2571e", "#ffbe4a"].forEach((c, q) => { x.fillStyle = c; x.fillText(w, d * (3 - q), d * (3 - q)); }); x.lineWidth = size * 0.05; x.strokeStyle = p.ink; x.strokeText(w, 0, 0); x.fillStyle = p.pale; x.fillText(w, 0, 0);
      } else {
        x.translate(px, ry + Math.sin(t * 2 + i) * size * 0.05); x.shadowColor = "rgba(74,60,170,0.95)"; x.shadowBlur = size * 0.35; x.fillStyle = "#fff"; x.fillText(w, 0, 0); x.shadowColor = "#ffd3ee"; x.shadowBlur = size * 0.2 * (0.6 + beatPulse); x.fillText(w, 0, 0);
      }
      x.restore();
    }
  });
  x.restore();
}

/** Title in one or two rows, as big as the space allows. */
function big(x: Ctx, words: string[], max: number, size: number, font: (n: number) => string) {
  const one = rowsOf(x, words, max, size, 1, font), two = words.length > 1 ? rowsOf(x, words, max, size, 2, font) : one;
  return one.size >= two.size * 0.72 ? one : two;
}
const spaced = (s: string, n = 1) => [...s].join("\u200a".repeat(n));

/** The name of the video, over the first shot. `k` 0..1 of the card. */
export function drawTitle(x: Ctx, film: Film, f: Fonts, k: number, t: number, W: number, H: number, pulse: number, /** With its shade and the name of the group. The poster writes them somewhere else. */ whole = true) {
  const { concept } = film, p = FILM_LOOK[concept], U = Math.min(W, H), tall = H > W, inn = clamp(k / 0.2), out = clamp((1 - k) / 0.14), a = Math.min(inn, out);
  if (a <= 0) return;
  const words = up(concept, film.title).split(" "), max = W * (tall ? 0.86 : 0.66), font = (n: number) => (concept === "elegant" ? `400 ${n}px ${f.serif}` : fontOf(concept, f, n));
  const { rows, size, widths } = big(x, concept === "elegant" ? words.map((w) => spaced(w.toUpperCase(), 1)) : words, max, U * (concept === "dreamy" ? 0.3 : 0.235), font), step = size * (concept === "dreamy" ? 0.92 : 1.06), cy = H * (tall ? 0.33 : 0.47), top = cy - ((rows.length - 1) * step) / 2, low = top + (rows.length - 1) * step + size * 0.62;
  x.save(); x.textBaseline = "middle"; x.textAlign = "left"; x.lineJoin = "round"; x.globalAlpha = a;
  // The picture behind goes down a little so the title is read at once.
  if (whole) { const g = x.createRadialGradient(W / 2, cy, 0, W / 2, cy, Math.max(W, H) * 0.6); g.addColorStop(0, rgba(p.ink, 0.6)); g.addColorStop(1, rgba(p.ink, 0.12)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.font = font(size);
  const small = Math.max(13, U * 0.034), group = film.group.toUpperCase();
  const label = (y: number, color: string, weight = "800", gap = 2) => { x.font = `${weight} ${small}px ${f.body}`; x.textAlign = "center"; x.fillStyle = color; x.fillText(spaced(group, gap), W / 2, y, max); return Math.min(max, x.measureText(spaced(group, gap)).width); };
  rows.forEach((row, r) => {
    const left = (W - widths[r]) / 2, y = top + r * step, go = out3((k * 4.2 - r * 0.35));
    x.font = font(size); x.textAlign = "left";
    if (concept === "rebel") {
      x.save(); x.translate(W / 2, y); x.rotate(-0.07 + r * 0.035); x.fillStyle = r ? p.ink : p.hot; rough(x, -widths[r] / 2 - size * 0.3, -size * 0.6, (widths[r] + size * 0.6) * go, size * 1.2, 31 * r + 5); x.fill(); x.beginPath(); x.rect(-widths[r] / 2 - size, -size, (widths[r] + size * 2) * go, size * 2); x.clip();
      for (const q of row) { x.fillStyle = p.ink; x.fillText(q.w, -widths[r] / 2 + q.x + size * 0.05, size * 0.09); x.fillStyle = r ? p.hot : "#fff"; x.fillText(q.w, -widths[r] / 2 + q.x, size * 0.03); } x.restore();
    } else row.forEach((q, n) => {
      x.save();
      if (concept === "elegant") { x.beginPath(); x.rect(0, y - size * 0.62, W, size * 1.24); x.clip(); x.translate(left + q.x, y + (1 - go) * size); x.fillStyle = "#ffffff"; x.fillText(q.w, 0, size * 0.03); x.globalCompositeOperation = "source-atop"; }
      else if (concept === "colorful") { let at = left + q.x; [...q.w].forEach((ch, i) => { const own = out3(k * 6 - (n * 3 + i) * 0.13), wide = x.measureText(ch).width; if (own > 0) { x.save(); x.translate(at + wide / 2, y - Math.sin(own * Math.PI) * size * 0.4 - pulse * size * 0.03 * ((i % 2) + 1)); x.rotate(((i + n) % 2 ? 1 : -1) * 0.07); x.scale(own, own); x.lineWidth = size * 0.26; x.strokeStyle = p.ink; x.strokeText(ch, -wide / 2, 0); x.lineWidth = size * 0.13; x.strokeStyle = "#fff"; x.strokeText(ch, -wide / 2, 0); x.fillStyle = p.pop[(i + n * 2) % 5]; x.fillText(ch, -wide / 2, 0); x.restore(); } at += wide; }); }
      else if (concept === "retro") { x.translate(left + q.x, y); const d = size * 0.06 * go; for (const [c, z] of [["#a8243f", 4], ["#e2571e", 3], ["#ffbe4a", 2], ["#2f8f8a", 1]] as const) { x.fillStyle = c; x.fillText(q.w, d * z, d * z); } x.fillStyle = p.pale; x.fillText(q.w, 0, 0); }
      else { x.translate(left + q.x, y + Math.sin(t * 1.6 + n) * size * 0.02); x.shadowColor = "rgba(255,190,240,0.95)"; x.shadowBlur = size * 0.24; x.beginPath(); x.rect(-size * 0.4, -size, (x.measureText(q.w).width + size * 0.8) * out3(k * 3 - n * 0.4 - r * 0.3), size * 2); x.clip(); x.fillStyle = "#fff"; x.fillText(q.w, 0, 0); }
      x.restore();
    });
  });
  if (!whole) { x.restore(); return; }
  const y = low + small * (concept === "retro" ? 1.9 : 1.3), later = clamp((k - 0.2) / 0.16) * a;
  x.globalAlpha = later;
  if (concept === "elegant") { const w = label(y, p.pale, "600", 4), s = Math.min(W * 0.1, U * 0.16); x.fillStyle = p.pale; x.fillRect(W / 2 - w / 2 - s * 1.2, y, s, 1.5); x.fillRect(W / 2 + w / 2 + s * 0.2, y, s, 1.5); x.lineWidth = Math.max(1, U * 0.002); x.strokeStyle = rgba(p.pale, 0.75); const m = U * 0.045, q = H * (tall ? 0.02 : 0.1); x.strokeRect(m, m + q, W - m * 2, H - (m + q) * 2); }
  else if (concept === "rebel") { x.save(); x.translate(W / 2, y + small * 0.4); x.rotate(0.02); x.font = `800 ${small}px ${f.body}`; const w = Math.min(max, x.measureText(spaced(group, 1)).width) + small * 2; x.fillStyle = p.pale; rough(x, -w / 2, -small * 0.95, w, small * 1.9, 77); x.fill(); x.textAlign = "center"; x.fillStyle = p.ink; x.fillText(spaced(group, 1), 0, 1, max); x.restore(); }
  else if (concept === "colorful") { x.font = `800 ${small}px ${f.body}`; const w = Math.min(max, x.measureText(spaced(group, 1)).width) + small * 2.4; x.fillStyle = p.ink; x.beginPath(); x.roundRect(W / 2 - w / 2, y + small * 0.1, w, small * 2.1, small); x.fill(); x.textAlign = "center"; x.fillStyle = "#fff"; x.fillText(spaced(group, 1), W / 2, y + small * 1.18, max); }
  else label(y, concept === "retro" ? p.pop[0] : "#fff6dc", "800", 3);
  x.restore();
}

/** What the last card says around the names, in the language of the game. */
export type CreditWords = { by: string; directed: string; director: string; starring: string; thanks: string };
/** Names of whoever is in the video, the group, the title and the address, over the last shot. */
export function drawCredits(x: Ctx, film: Film, f: Fonts, names: string[], k: number, W: number, H: number, words?: CreditWords) {
  const { concept } = film, p = FILM_LOOK[concept], U = Math.min(W, H), tall = H > W, a = clamp(k / 0.16);
  if (a <= 0) return;
  x.save(); x.textBaseline = "middle"; x.lineJoin = "round";
  // Wide: a column at the right of the people. Tall: under them.
  const g = tall ? x.createLinearGradient(0, H * 0.4, 0, H * 0.72) : x.createLinearGradient(W * 0.4, 0, W * 0.72, 0);
  g.addColorStop(0, rgba(p.ink, 0)); g.addColorStop(1, rgba(p.ink, 0.9)); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, H);
  const cx = tall ? W / 2 : W * 0.79, max = tall ? W * 0.88 : W * 0.36, top = tall ? H * 0.57 : H * (p.bars ? 0.17 : 0.13);
  const row = (i: number, paint: () => void) => { const go = out3((k - 0.08 - i * 0.045) / 0.2); if (go <= 0) return; x.save(); x.globalAlpha = go; x.translate(0, (1 - go) * U * 0.04); x.textAlign = "center"; paint(); x.restore(); };
  const font = (n: number) => (concept === "elegant" ? `400 ${n}px ${f.serif}` : fontOf(concept, f, n)), title = concept === "elegant" ? spaced(film.title.toUpperCase()) : up(concept, film.title);
  let size = U * (concept === "dreamy" ? 0.15 : 0.115);
  for (; size > 12; size *= 0.94) { x.font = font(size); if (x.measureText(title).width <= max) break; }
  row(0, () => { x.font = font(size); if (concept === "colorful") { x.lineWidth = size * 0.2; x.strokeStyle = p.ink; x.strokeText(title, cx, top); } if (concept === "retro") { x.fillStyle = p.pop[1]; x.fillText(title, cx + size * 0.06, top + size * 0.06); } x.fillStyle = concept === "rebel" ? p.hot : concept === "colorful" ? p.pop[1] : p.pale; x.fillText(title, cx, top); });
  const small = U * 0.036, line = small * 1.75;
  const tone = concept === "retro" ? p.pop[0] : concept === "colorful" ? "#9fe0ff" : p.leaks[1], by = words ? `${words.by} ${film.group}` : film.group;
  row(1, () => { x.font = `800 ${small}px ${f.body}`; x.fillStyle = tone; x.fillText(words ? by : spaced(film.group.toUpperCase(), 2), cx, top + size * 0.62 + small, max); });
  // A small word over the names, and the director under them.
  const note = (y: number, a: string, b: string) => { x.font = `600 ${small * 0.82}px ${f.body}`; const w1 = x.measureText(a).width; x.font = `800 ${small * 0.92}px ${f.body}`; const w2 = b ? x.measureText(b).width + small * 0.4 : 0; x.textAlign = "left"; x.font = `600 ${small * 0.82}px ${f.body}`; x.fillStyle = "rgba(255,255,255,0.82)"; x.fillText(a, cx - (w1 + w2) / 2, y); if (b) { x.font = `800 ${small * 0.92}px ${f.body}`; x.fillStyle = "#fff"; x.fillText(b, cx - (w1 + w2) / 2 + w1 + small * 0.4, y); } };
  if (words) row(2, () => note(top + size * 0.62 + small * 2.75, words.starring, ""));
  // Names, in two columns when they are many.
  const y0 = top + size * 0.62 + small * (words ? 4.3 : 3.1), cols = names.length > 4 ? 2 : 1, per = Math.ceil(names.length / cols), gap = max / cols;
  names.forEach((name, i) => { const c = Math.floor(i / per), nx = cols === 1 ? cx : cx - gap / 2 + c * gap, ny = y0 + (i % per) * line; row(3 + i, () => { x.font = concept === "elegant" ? `italic 400 ${small * 1.24}px ${f.serif}` : concept === "dreamy" ? `700 ${small * 1.5}px ${f.hand}` : `400 ${small * 1.2}px ${f.display}`; x.fillStyle = "#fff"; x.fillText(name, nx, ny, gap * 0.94); }); });
  const last = y0 + per * line, end = last + small * (words ? 1.7 : 0.9);
  if (words) row(3 + names.length, () => note(last + small * 0.15, words.directed, words.director));
  row(4 + names.length, () => { x.fillStyle = concept === "elegant" ? p.pale : p.hot; hornStar(x, cx, end + small * 0.4, small * 0.8); x.fill(); x.textAlign = "center"; if (words) { x.font = `700 ${small * 0.9}px ${f.body}`; x.fillStyle = tone; x.fillText(words.thanks, cx, end + small * 2.1, max); } x.font = `700 ${Math.max(12, small * 0.8)}px ${f.body}`; x.fillStyle = "#ffffff"; x.fillText(film.site, cx, end + small * (words ? 3.4 : 2.4), max); });
  x.restore();
}
export type { FilmLook };
