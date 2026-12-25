import type { Concept } from "../../debut.ts";
import { expressionSrc, type Expression } from "../../expressions.ts";
import { FACE_BOX } from "../../face-box.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { canvas, loadImage, scratch, soften, wipe, type Sprite } from "../../stage/scene/sprites.ts";
import { clamp, hash, loop, type FilmLook, type SetLight } from "./look.ts";

/**
 * The members in front of the lens. The illustration of each one (448 x 608, in the clothes of the concept) is lit once for
 * each place; the eyes and the mouth are small pictures cut from her five expressions, so she sings, blinks and changes her
 * face like in an animation: three mouths and three eyes. One picture for each person is put together only when her face changes.
 */
type Ctx = CanvasRenderingContext2D;
const IW = 448, IH = 608;

/** Everything of one face that comes from files. Kept only while the pictures of the film are made. */
export type Raw = { face: number; body: HTMLImageElement; looks: Partial<Record<Expression, HTMLImageElement>>; skin: string; hair: string; cloth: string; sleeve: string };
const rawSrc = (face: number, concept: Concept) => `/games/monster-stage/outfits/${concept}/f${String(face + 1).padStart(2, "0")}.webp`;
const oldSrc = (face: number) => `/games/monster-stage/cutouts/f${String(face + 1).padStart(2, "0")}.webp`;

export async function loadRaw(face: number, concept: Concept, faces: Expression[]): Promise<Raw | null> {
  const want = [...new Set<Expression>(["happy", "excited", "tired", ...faces])].filter((e) => e !== "normal");
  const [body, ...looks] = await Promise.all([loadImage(rawSrc(face, concept)).then((i) => i ?? loadImage(oldSrc(face))), ...want.map((e) => loadImage(expressionSrc(face, e)))]);
  if (!body) return null;
  // Colours of her skin, hair and clothes, for the body that is drawn in the wide shots.
  const [fx, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0], u = chin - fy, [c, x] = scratch(IW / 4, IH / 4);
  x.drawImage(body, 0, 0, IW / 4, IH / 4);
  const at = (px: number, py: number, else_: string) => { const d = x.getImageData(clamp(Math.round(px / 4), 1, IW / 4 - 2), clamp(Math.round(py / 4), 1, IH / 4 - 2), 1, 1).data; return d[3] < 200 ? else_ : `#${((d[0] << 16) | (d[1] << 8) | d[2]).toString(16).padStart(6, "0")}`; };
  const skin = at(fx + u * 0.3, fy + u * 0.3, "#f3cdb4"), hair = at(fx, fy - u * 1.12, "#3a2a2a"), cloth = at(fx - u * 0.45, Math.min(IH - 12, chin + u * 1.35), "#dcd6ec"), sleeve = at(fx + u * 1.25, Math.min(IH - 12, chin + u * 1.2), cloth);
  wipe(c);
  return { face, body, looks: Object.fromEntries(want.map((e, i) => [e, looks[i] ?? undefined])), skin, hair, cloth, sleeve };
}

type Part = { img: Sprite; x: number; y: number };
export type Figure = {
  face: number; scale: number; fx: number; fy: number; chin: number;
  body: Sprite; rim: Sprite;
  /** Cut from her expressions: "tired" are the half-closed eyes and the closed mouth, "happy" the closed eyes, "excited" the open mouth. */
  eyes: Partial<Record<Expression, Part>>; mouths: Partial<Record<Expression, Part>>;
  /** The picture that is stamped, and what it shows now. */
  work: Sprite; ctx: Ctx; shown: string;
  raw: Pick<Raw, "skin" | "hair" | "cloth" | "sleeve">; light: SetLight;
};

/** The picture without the straight cut at its sides. */
function rounded(img: HTMLImageElement, w: number, h: number): Sprite {
  const [c, x] = scratch(w, h);
  x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, w, h);
  x.globalCompositeOperation = "destination-out";
  for (const side of [0, 1]) { const g = x.createLinearGradient(side ? w : 0, 0, side ? w * 0.955 : w * 0.045, 0); g.addColorStop(0, "#000"); g.addColorStop(0.25, "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(side ? w * 0.955 : 0, h * 0.36, w * 0.045, h); }
  return c;
}

/** Lights one member for one place. `scale`: size of her pictures (1 for close-ups, less for the wide shots). */
export function dress(raw: Raw, light: SetLight, film: FilmLook, scale: number): Figure {
  const w = Math.round(IW * scale), h = Math.round(IH * scale), [px, py, pc] = FACE_BOX[raw.face] ?? FACE_BOX[0], fx = px / IW, fy = py / IH, chin = pc / IH, half = chin - fy;
  const tone = (x: Ctx, y0: number, height: number) => {
    // Against the light: the hair takes the colour of the room, the face stays clear, the clothes go down into the dark.
    const g = x.createLinearGradient(0, -y0, 0, h - y0);
    g.addColorStop(0, mix(light.face, light.body, 0.35)); g.addColorStop(clamp(fy - half * 0.5), light.face); g.addColorStop(clamp(chin), light.face);
    g.addColorStop(clamp(chin + half * 0.35), mix(light.face, light.body, 0.75)); g.addColorStop(clamp(chin + half * 1.6), light.body); g.addColorStop(1, mix(light.body, light.low, 0.72));
    x.globalCompositeOperation = "multiply"; x.fillStyle = g; x.fillRect(0, 0, w, height);
    x.globalCompositeOperation = "soft-light"; x.globalAlpha = film.tint * 0.5; x.fillStyle = film.light; x.fillRect(0, 0, w, height); x.globalAlpha = 1;
  };
  const cut = rounded(raw.body, w, h);
  const [body, b] = canvas(w, h);
  b.drawImage(cut, 0, 0); tone(b, 0, h); b.globalCompositeOperation = "destination-in"; b.drawImage(cut, 0, 0);

  // Edge light: one colour on each side, in three widths.
  const [rim, r] = canvas(w, h);
  for (const [side, color] of [[1, light.left], [-1, light.right]] as const) {
    const [c, x] = scratch(w, h);
    for (const [k, alpha] of [[2.5, 0.85], [6, 0.5], [13, 0.3]] as const) {
      const [e, y] = scratch(w, h);
      y.drawImage(cut, 0, 0); y.globalCompositeOperation = "destination-out"; y.drawImage(cut, side * k * scale, 0.5 * k * scale);
      x.globalAlpha = alpha; x.drawImage(e, 0, 0); wipe(e);
    }
    const smooth = soften(c, w, h, 1.8);
    x.globalAlpha = 1; x.globalCompositeOperation = "copy"; x.drawImage(smooth, 0, 0); wipe(smooth);
    x.globalCompositeOperation = "destination-in"; x.drawImage(cut, 0, 0);
    x.globalCompositeOperation = "source-in"; x.fillStyle = mix(color, "#ffffff", 0.12); x.fillRect(0, 0, w, h);
    r.globalCompositeOperation = "lighter"; r.globalAlpha = light.rim; r.drawImage(c, 0, 0); wipe(c);
  }

  // Eyes and mouth, cut between them, lit like the rest.
  const split = fy + half * 0.36, soft = half * 0.09, x0 = Math.max(0, Math.floor((fx - half * 1.3) * w)), x1 = Math.min(w, Math.ceil((fx + half * 1.3) * w));
  const part = (img: HTMLImageElement | undefined, eyes: boolean): Part | undefined => {
    if (!img) return undefined;
    const top = Math.max(0, Math.floor((eyes ? fy - half * 1.25 : split - soft) * h)), end = Math.min(h, Math.ceil((eyes ? split + soft : chin + half * 0.12) * h)), [c, x] = canvas(x1 - x0, end - top), [m, y] = scratch(x1 - x0, end - top);
    y.imageSmoothingQuality = "high"; y.drawImage(img, -x0, -top, w, h);
    y.globalCompositeOperation = "destination-in";
    const g = y.createLinearGradient(0, (split - soft) * h - top, 0, (split + soft) * h - top); g.addColorStop(0, eyes ? "#000" : "rgba(0,0,0,0)"); g.addColorStop(1, eyes ? "rgba(0,0,0,0)" : "#000");
    y.fillStyle = g; y.fillRect(0, 0, m.width, m.height);
    // Lit on top of her face: alone, its soft edge would take the colour of the light and draw a line around the mouth.
    x.drawImage(cut, -x0, -top); x.drawImage(m, 0, 0); tone(x, top, end - top); x.globalCompositeOperation = "destination-in"; x.drawImage(m, 0, 0); wipe(m);
    return { img: c, x: x0, y: top };
  };
  const eyes: Figure["eyes"] = {}, mouths: Figure["mouths"] = {};
  for (const e of Object.keys(raw.looks) as Expression[]) { eyes[e] = part(raw.looks[e], true); mouths[e] = part(raw.looks[e], false); }
  wipe(cut);
  const [work, ctx] = canvas(w, h);
  return { face: raw.face, scale, fx, fy, chin, body, rim, eyes, mouths, work, ctx, shown: "", raw: { skin: raw.skin, hair: raw.hair, cloth: raw.cloth, sleeve: raw.sleeve }, light };
}

/** What her face does at a moment. `voice`: she is singing now. `look`: the expression of the shot; `k` 0..1: how far the shot is. */
export function faceNow(id: number, t: number, voice: boolean, look: Expression, k: number): { eyes: Expression; mouth: Expression } {
  // A blink every three seconds or so, each one at her own time.
  const every = 2.4 + hash(id, 3) * 1.5, turn = Math.floor(t / every + hash(id)), at = (t / every + hash(id) - turn) * every - hash(turn, id % 97) * 0.9 - 0.3;
  const blink: Expression | null = at > 0 && at < 0.19 ? (at < 0.05 || at > 0.13 ? "tired" : "happy") : null;
  // A smile closes the eyes: only for a moment, and never everybody at once.
  const from = 0.12 + hash(id, 11) * 0.62, smiling = look === "happy" ? k > from && k < from + 0.34 : true, eyes: Expression = blink ?? (smiling ? look : "normal");
  if (!voice) return { eyes, mouth: smiling ? look : "normal" };
  // Drawn on twos: the mouth changes about eight times a second, and closes between the words.
  const n = Math.floor(t * 8.4), v = hash(n, 5 + (id % 13));
  return { eyes, mouth: loop(n, 5) === 4 || v < 0.16 ? "tired" : v < 0.5 ? "happy" : "excited" };
}

/** Puts her face together (only when it changed). `rim`: 0..1. `fade`: only the head and the shoulders, for the drawn body. */
export function compose(f: Figure, eyes: Expression, mouth: Expression, rim: number, fade: boolean, back = false) {
  const level = Math.round(clamp(rim) * 5) / 5, key = `${eyes}|${mouth}|${level}|${fade}|${back}`;
  if (f.shown === key) return;
  f.shown = key;
  const x = f.ctx, { width: w, height: h } = f.work;
  x.globalAlpha = 1; x.globalCompositeOperation = "copy"; x.drawImage(f.body, 0, 0);
  x.globalCompositeOperation = "source-over";
  if (back) {
    // Her back in a turn: only the hair, with its shine.
    x.globalCompositeOperation = "source-atop";
    const g = x.createLinearGradient(0, 0, 0, f.chin * h * 1.12); g.addColorStop(0, mix(f.raw.hair, "#ffffff", 0.18)); g.addColorStop(0.3, f.raw.hair); g.addColorStop(0.94, mix(f.raw.hair, "#000000", 0.42)); g.addColorStop(1, rgba(f.raw.hair, 0));
    x.fillStyle = g; x.fillRect(0, 0, w, f.chin * h * 1.12);
  } else {
    const e = f.eyes[eyes], m = f.mouths[mouth];
    if (e) x.drawImage(e.img, e.x, e.y);
    if (m) x.drawImage(m.img, m.x, m.y);
  }
  if (level > 0) { x.globalCompositeOperation = "lighter"; x.globalAlpha = level; x.drawImage(f.rim, 0, 0); x.globalAlpha = 1; }
  if (!fade) {
    // The clothes go down into the dark: the picture ends there, and what follows is its last row.
    x.globalCompositeOperation = "source-atop"; const low = Math.min(0.9, f.chin + (f.chin - f.fy) * 1.1);
    const g = x.createLinearGradient(0, low * h, 0, h * 0.985); g.addColorStop(0, rgba(f.light.low, 0)); g.addColorStop(1, rgba(mix(f.light.low, f.light.ink, 0.45), 0.8));
    x.fillStyle = g; x.fillRect(0, low * h, w, h);
  } else {
    const from = f.chin + (f.chin - f.fy) * 0.62, to = f.chin + (f.chin - f.fy) * 1.26;
    x.globalCompositeOperation = "destination-out";
    const g = x.createLinearGradient(0, from * h, 0, to * h); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000");
    x.fillStyle = g; x.fillRect(0, from * h, w, h);
  }
  x.globalCompositeOperation = "source-over";
}

export type Pose = {
  /** Middle of her face on the window and half of its height (middle to chin), in pixels. */
  x: number; y: number; u: number;
  rot: number; flip: boolean;
  /** Stretch, side bend of the body, of the head, nod, and hair and clothes in the wind. */
  sx: number; sy: number; sway: number; tilt: number; nod: number; wind: number; time: number;
};
const HALF_CUT = 0.968;

/** Stamps her on the picture, bent slice by slice: the body leads, the head follows, the clothes move with the air. */
export function stamp(x: Ctx, f: Figure, p: Pose, floor: number, strips: number, part = 1) {
  const k = p.u / ((f.chin - f.fy) * IH), w = IW * k, h = IH * k * part, lw = f.work.width, lh = f.work.height * part, sh = lh / strips, dh = h / strips;
  const neck = f.chin, half = f.chin - f.fy, faceX = f.fx * w;
  x.save();
  x.translate(p.x, p.y); if (p.flip) x.scale(-1, 1);
  // She turns around her waist, not around her face.
  const deep = Math.min(h - f.fy * IH * k, p.u * 4.5);
  x.translate(0, deep); x.rotate(p.rot); x.scale(p.sx, p.sy); x.translate(0, -deep);
  const bend = (v: number) => {
    const head = v >= neck + half * 0.6 ? 0 : v <= neck - half * 0.2 ? 1 : (neck + half * 0.6 - v) / (half * 0.8), low = clamp((v - neck) / 0.4);
    return (p.sway * Math.sin((1 - v) * 2.1) * 0.6 + p.tilt * Math.max(0, neck - v) + p.sway * 0.12 * head + p.wind * low * Math.sin(p.time * 2.3 - v * 9)) * w;
  };
  let d0 = bend(0);
  for (let i = 0; i < strips; i++) {
    const v0 = (i / strips) * part, d1 = bend(((i + 1) / strips) * part), top = -f.fy * IH * k, drop = v0 < neck ? (neck - v0) * h * 0.02 * p.nod : 0, y = top + i * dh + drop, over = i === strips - 1 ? 0 : 1.1, slant = (d1 - d0) / dh;
    x.save();
    x.transform(1, 0, slant, 1, d0 - slant * y, 0);
    x.drawImage(f.work, 0, i * sh, lw, Math.min(lh - i * sh, sh + (over * sh) / dh), -faceX, y, w, dh + over);
    x.restore();
    d0 = d1;
  }
  // The illustration ends at the waist: the clothes go on down to the edge of the window.
  const end = -f.fy * IH * k + h, need = floor - (p.y + end);
  if (part === 1 && need > -2) { x.translate(d0, 0); x.drawImage(f.work, 0, lh * HALF_CUT - 1, lw, 2, -faceX, end - 1.5, w, need + p.u * 0.3 + 4); }
  x.restore();
}
