import { expressionSrc, type Expression } from "./expressions";
import { FACE_BOX } from "./face-box";
import type { Position } from "./final";

/**
 * The debut poster (package P5): 1080 x 1350, painted in the browser with the game's own art. The last screen of
 * Fase 1 hangs this same picture on the wall, so what the player sees is what the player keeps.
 */
export type PosterInput = {
  presents: string; group: string; title: string; caption: string; debut: string; date: string; fandom?: string; footer: string;
  /** Light of the fan club: strong, middle, pale. */
  tones: readonly [string, string, string];
  cast: { name: string; face: number; position: Position; label: string; tone: string }[];
};

export const POSTER_W = 1080, POSTER_H = 1350;
const W = POSTER_W, H = POSTER_H, DIR = "/games/monster-stage", INK = "#160c28", BODY = "system-ui, sans-serif";
type Ctx = CanvasRenderingContext2D;

const load = (src: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

/** The biggest size, up to `size`, at which the text fits in `max`. Leaves the font set. */
function sized(x: Ctx, text: string, max: number, size: number, weight: string, family: string, least = 14) {
  let n = size;
  for (; n > least; n -= 1) {
    x.font = `${weight} ${n}px ${family}`;
    if (x.measureText(text).width <= max) break;
  }
  x.font = `${weight} ${n}px ${family}`;
  return n;
}
/** One line, or two balanced ones when that makes the letters clearly bigger. */
function broken(x: Ctx, text: string, max: number, size: number, two: number, weight: string, family: string): { lines: string[]; size: number } {
  const words = text.split(" ");
  let best = { lines: [text], size: sized(x, text, max, size, weight, family) };
  if (best.size >= size * 0.72) return best;
  words.slice(1).forEach((_, i) => {
    const lines = [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")], n = Math.min(...lines.map((l) => sized(x, l, max, two, weight, family)));
    if (n > best.size) best = { lines, size: n };
  });
  return best;
}

/** Where each position stands: middle of the face, half of a face, and who covers whom. */
const PLACE: Record<Position, [x: number, y: number, half: number]> = {
  rap: [150, 520, 60], vocal: [402, 480, 61], maknae: [678, 480, 61], dance: [930, 520, 60],
  leader: [262, 672, 74], visual: [818, 672, 74], center: [540, 664, 88],
};
const BACK_TO_FRONT: Position[] = ["vocal", "maknae", "rap", "dance", "leader", "visual", "center"];
const SMILE: Record<Position, Expression> = { leader: "happy", vocal: "excited", dance: "excited", rap: "happy", visual: "happy", center: "excited", maknae: "excited" };

export async function renderPoster(input: PosterInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const x = canvas.getContext("2d");
  if (!x) throw new Error("canvas unavailable");
  x.imageSmoothingQuality = "high";
  const display = `${getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "Impact"}, Impact, sans-serif`, [strong, middle, pale] = input.tones;
  await document.fonts?.ready;
  await document.fonts?.load(`400 100px ${display}`).catch(() => null);
  const [bg, ...people] = await Promise.all([
    load(`${DIR}/bg/showcase.webp`),
    ...input.cast.map((p) => Promise.all([load(`${DIR}/cutouts/f${String(p.face + 1).padStart(2, "0")}.webp`), load(expressionSrc(p.face, SMILE[p.position]))])),
  ]);

  // The stage, in the light of the fan club.
  x.fillStyle = "#1a0b33"; x.fillRect(0, 0, W, H);
  if (bg) { const s = Math.max(W / bg.naturalWidth, 1010 / bg.naturalHeight), w = bg.naturalWidth * s, h = bg.naturalHeight * s; x.drawImage(bg, (W - w) / 2, 0, w, h); }
  const wash = x.createLinearGradient(0, 0, 0, H);
  wash.addColorStop(0, "rgba(22,8,46,0.9)"); wash.addColorStop(0.3, "rgba(34,12,70,0.62)"); wash.addColorStop(0.7, "rgba(22,8,46,0.7)"); wash.addColorStop(1, "#150828");
  x.fillStyle = wash; x.fillRect(0, 0, W, H);
  // Slanted stripes behind the seven (never rays around a circle: they read as the Rising Sun flag).
  x.save();
  for (let i = 0; i < 9; i += 1) {
    const from = -260 + i * 190, g = x.createLinearGradient(0, 0, 0, 1050);
    g.addColorStop(0, `${i % 2 ? strong : middle}66`); g.addColorStop(1, `${i % 2 ? strong : middle}00`);
    x.fillStyle = g; x.beginPath(); x.moveTo(from + 420, 0); x.lineTo(from + 510, 0); x.lineTo(from + 90, 1050); x.lineTo(from, 1050); x.fill();
  }
  x.restore();
  // The big light behind them.
  x.save();
  x.shadowColor = strong; x.shadowBlur = 90;
  const sun = x.createLinearGradient(0, 270, 0, 900);
  sun.addColorStop(0, pale); sun.addColorStop(0.5, middle); sun.addColorStop(1, strong);
  x.fillStyle = sun; x.beginPath(); x.arc(540, 640, 372, 0, Math.PI * 2); x.fill();
  x.restore();
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 5; x.beginPath(); x.arc(540, 640, 394, 0, Math.PI * 2); x.stroke();

  // The seven, measured by the head, far ones first, each one with a white outline like a sticker.
  const mist = (from: number, to: number, full: number) => { const g = x.createLinearGradient(0, from, 0, to); g.addColorStop(0, "rgba(21,8,40,0)"); g.addColorStop(0.7, `rgba(21,8,40,${full * 0.92})`); g.addColorStop(1, `rgba(21,8,40,${full})`); x.fillStyle = g; x.fillRect(0, from, W, H - from); };
  for (const position of BACK_TO_FRONT) {
    // Some pictures end at the shoulders: the far row stands in the dark, and the front row comes out of it.
    if (position === "leader") mist(596, 742, 0.96);
    const i = input.cast.findIndex((p) => p.position === position), pic = people[i], art = pic?.[0];
    if (!art) continue;
    const [cx, at, base] = PLACE[position], [fx, fy, chin] = FACE_BOX[input.cast[i].face] ?? FACE_BOX[0], reach = (602 - fy) / (chin - fy), near = Math.max(0, 3.2 - reach);
    // A close-up comes a little nearer and lower, so that it also reaches the dark.
    const half = base * (1 + near * 0.12), cy = at + near * 26, k = half / (chin - fy), w = 448 * k, h = 608 * k;
    const one = document.createElement("canvas"); one.width = Math.ceil(w); one.height = Math.ceil(h);
    const y = one.getContext("2d")!; y.imageSmoothingQuality = "high";
    y.drawImage(art, 0, 0, w, h);
    if (pic[1]) y.drawImage(pic[1], 0, 0, w, h);
    // The painted sides end in a soft edge.
    y.globalCompositeOperation = "destination-in";
    const side = y.createLinearGradient(0, 0, w, 0);
    side.addColorStop(0, "transparent"); side.addColorStop(0.06, "#000"); side.addColorStop(0.94, "#000"); side.addColorStop(1, "transparent");
    y.fillStyle = side; y.fillRect(0, 0, w, h);
    x.save(); x.shadowColor = "rgba(22,8,46,0.75)"; x.shadowBlur = 26; x.shadowOffsetY = 6;
    x.drawImage(one, cx - fx * k, cy - fy * k); x.restore();
  }
  mist(756, 868, 1);

  // Sparkles and paper, the same on every poster.
  for (let i = 0; i < 70; i += 1) {
    const px = (i * 397) % W, py = 60 + ((i * 211) % 700), r = 4 + (i % 4) * 2;
    if (Math.hypot(px - 540, py - 600) < 400 || py < 260 || py > 420) continue;
    x.save(); x.translate(px, py); x.rotate(i); x.fillStyle = [pale, middle, "#ffffff", "#ffe27a"][i % 4]; x.fillRect(-r, -r / 2, r * 2, r); x.restore();
  }

  // Who presents, and the name of the group.
  x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round";
  x.fillStyle = "#ffffff"; sized(x, input.presents, W - 180, 34, "700", BODY, 18); x.fillText(input.presents, 540, 84, W - 120);
  const big = sized(x, input.group.toUpperCase(), W - 110, 196, "400", display, 40), base = 118 + big * 0.86;
  x.strokeStyle = INK; x.lineWidth = Math.max(10, big * 0.13); x.strokeText(input.group.toUpperCase(), 540, base + 5, W - 90);
  x.fillStyle = strong; x.fillText(input.group.toUpperCase(), 540, base + 8, W - 90);
  const gold = x.createLinearGradient(0, base - big * 0.8, 0, base);
  gold.addColorStop(0, "#ffffff"); gold.addColorStop(0.55, "#ffffff"); gold.addColorStop(1, pale);
  x.fillStyle = gold; x.fillText(input.group.toUpperCase(), 540, base, W - 90);

  // A ribbon with the title.
  sized(x, input.title, 560, 46, "400", display, 24);
  const wide = x.measureText(input.title).width + 76;
  x.save(); x.translate(540, 838); x.rotate(-0.022);
  x.fillStyle = INK; x.beginPath(); x.roundRect(-wide / 2 - 5, -40, wide + 10, 84, 18); x.fill();
  x.fillStyle = "#ffe27a"; x.beginPath(); x.roundRect(-wide / 2, -36, wide, 72, 14); x.fill();
  x.fillStyle = INK; x.textBaseline = "middle"; x.fillText(input.title, 0, 2, wide - 40); x.restore();
  x.textBaseline = "alphabetic";

  // Seven names, four and three, in the order they stand.
  const order: Position[] = ["rap", "vocal", "maknae", "dance", "leader", "center", "visual"], CW = 238, CH = 108, GAP = 14;
  order.forEach((position, i) => {
    const p = input.cast.find((c) => c.position === position);
    if (!p) return;
    const row = i < 4 ? 0 : 1, n = row ? 3 : 4, col = row ? i - 4 : i, left = (W - (n * CW + (n - 1) * GAP)) / 2 + col * (CW + GAP), top = 896 + row * (CH + GAP);
    x.fillStyle = "#fff7fb"; x.beginPath(); x.roundRect(left, top, CW, CH, 16); x.fill();
    x.save(); x.beginPath(); x.roundRect(left, top, CW, CH, 16); x.clip(); x.fillStyle = p.tone; x.fillRect(left, top, CW, 42); x.restore();
    x.fillStyle = "#ffffff"; sized(x, p.label, CW - 24, 26, "800", BODY); x.fillText(p.label, left + CW / 2, top + 30, CW - 20);
    x.fillStyle = "#26123d";
    const name = broken(x, p.name, CW - 22, 31, 25, "800", BODY);
    x.font = `800 ${name.size}px ${BODY}`;
    if (name.lines.length === 1) x.fillText(p.name, left + CW / 2, top + 75 + name.size * 0.36, CW - 18);
    else name.lines.forEach((l, k) => x.fillText(l, left + CW / 2, top + 67 + k * (name.size + 3), CW - 18));
  });

  // The day.
  const Y = 1144;
  const band = x.createLinearGradient(0, 0, W, 0);
  band.addColorStop(0, strong); band.addColorStop(0.5, middle); band.addColorStop(1, strong);
  x.fillStyle = band; x.fillRect(0, Y, W, 116);
  x.fillStyle = INK; x.fillRect(0, Y, W, 5); x.fillRect(0, Y + 111, W, 5);
  const day = `${input.debut}  ${input.date}`.toUpperCase();
  const dn = sized(x, day, W - 120, 86, "400", display, 40);
  x.fillStyle = INK; x.fillText(day, 540, Y + 58 + dn * 0.36, W - 100);

  x.fillStyle = "#ffffff"; sized(x, input.caption, W - 100, 28, "600", BODY, 18); x.fillText(input.caption, 540, 1300, W - 80);
  const last = [input.fandom, input.footer].filter(Boolean).join(" · ");
  x.fillStyle = "#d8cbe8"; sized(x, last, W - 100, 20, "500", BODY, 13); x.fillText(last, 540, 1333, W - 80);

  return new Promise((resolve, reject) => { canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png"); });
}
