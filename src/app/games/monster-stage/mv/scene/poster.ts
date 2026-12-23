import type { MvSet } from "../../mv.ts";
import { HAND_FAMILY } from "../../memories/hand.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { canvas, clearShelf, glow, seeded, shelve, type Shelf } from "../../stage/scene/sprites.ts";
import type { Film } from "../contract.ts";
import { buildCards, drawCard } from "./cards.ts";
import { FILM_LOOK, SET_LIGHT, TAU } from "./look.ts";
import { compose, dress, loadRaw, stamp } from "./people.ts";
import { buildPlace, drawPlace, gradeOver } from "./places.ts";
import { drawTitle, fontsNow, loadFonts, type CreditWords } from "./words.ts";

/** The poster of the video, drawn in the browser: the seven in the light of one place, the title as it is in the film, and the address of the game. Never the name of who plays. */
export const POSTER = [1080, 1350] as const;
/** The name in front first, then the two at her sides, then the four behind. x, y of the face, half of it, turn. */
const SPOTS: [number, number, number, number][] = [[540, 560, 116, 0], [262, 612, 98, -0.03], [820, 612, 98, 0.03], [402, 386, 74, -0.02], [684, 386, 74, 0.02], [150, 420, 74, -0.04], [934, 420, 74, 0.04]];

export type PosterInput = { film: Film; set: MvSet; /** Four lines at the foot: the place where it was filmed, who is in it, who directed. */ setName: string; people: { face: number; name: string }[]; words: CreditWords };
export async function drawPoster(input: PosterInput): Promise<HTMLCanvasElement> {
  const { film, set, people, words } = input, [W, H] = POSTER, view = document.createElement("canvas"), x = view.getContext("2d")!, p = FILM_LOOK[film.concept], light = SET_LIGHT[set], shelf: Shelf = new Set(), spots = people.length === 7 ? SPOTS : SPOTS.slice(0, people.length);
  view.width = W; view.height = H;
  const own = <T,>(make: () => T): T => { const done = shelve(shelf); try { return make(); } finally { done(); } };
  const place = await buildPlace(set, film.concept, 1, () => false), raws = await Promise.all(people.map((q) => loadRaw(q.face, film.concept, [])));
  const display = fontsNow().display;
  await loadFonts(display, ...(film.concept === "dreamy" ? [HAND_FAMILY] : []));
  const f = fontsNow(HAND_FAMILY);

  x.imageSmoothingQuality = "high"; x.fillStyle = p.ink; x.fillRect(0, 0, W, H);
  if (place) { drawPlace(x, place, { zoom: 1, x: 0, y: 0, roll: 0 }, W, H * 0.86, 0.25, 0, 0.6, 1); for (const c of [place.far, place.soft, ...place.near.map((n) => n.img), ...place.bokeh.map((b) => b.img)]) shelf.add(c); }
  gradeOver(x, W, H, film.concept);
  // A window behind the heads, with the graphic picture of the concept.
  const cx = 540, cy = 500, R = 418;
  x.save(); x.shadowColor = rgba(p.ink, 0.8); x.shadowBlur = 60; x.fillStyle = p.ink; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); x.restore();
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); x.translate(cx - W / 2, cy - H * 0.46); own(() => drawCard(x, buildCards(film.concept), film.concept, W, H, 2.4, 0.5, 3)); x.restore();
  x.lineWidth = 9; x.strokeStyle = p.pale; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke(); x.lineWidth = 3; x.strokeStyle = rgba(p.pale, 0.6); x.beginPath(); x.arc(cx, cy, R + 20, 0, TAU); x.stroke();
  const halo = own(() => glow(light.glow, 256, 0.1)); x.globalCompositeOperation = "screen"; x.globalAlpha = 0.45; x.drawImage(halo, -120, 40, 1320, 1000); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  // From the back to the front.
  spots.map((s, i) => ({ s, i })).reverse().forEach(({ s: [px, py, u, rot], i }) => {
    const raw = raws[i]; if (!raw) return;
    const d = own(() => dress(raw, light, p, 1)), back = i > 2;
    compose(d, "normal", i === 0 ? "excited" : i % 2 ? "happy" : "normal", back ? 0.8 : 1, false);
    x.save(); if (!back) { x.shadowColor = rgba(light.ink, 0.75); x.shadowBlur = 34; }
    stamp(x, d, { x: px, y: py, u, rot, flip: false, sx: 1, sy: 1, sway: 0, tilt: 0, nod: 0, wind: 0, time: 0 }, H, 1); x.restore();
    if (i === 3) { // Air between the two rows.
      const g = x.createLinearGradient(0, 300, 0, 900); g.addColorStop(0, rgba(light.air, 0)); g.addColorStop(1, rgba(mix(light.air, light.ink, 0.35), 0.55)); x.fillStyle = g; x.fillRect(0, 300, W, 700);
    }
  });
  // The foot goes down into the ink of the concept: that is where the words are.
  let g = x.createLinearGradient(0, 700, 0, 1000); g.addColorStop(0, rgba(p.ink, 0)); g.addColorStop(0.62, rgba(p.ink, 0.86)); g.addColorStop(1, p.ink); x.fillStyle = g; x.fillRect(0, 700, W, H - 700);
  g = x.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, rgba(p.ink, 0.75)); g.addColorStop(1, rgba(p.ink, 0)); x.fillStyle = g; x.fillRect(0, 0, W, 220);
  own(() => { const r = seeded(film.title.length * 7 + 3); for (let i = 0; i < 46; i++) { const z = 3 + r() * 8, px = r() * W, py = 180 + r() * 760; x.globalAlpha = 0.35 + r() * 0.6; x.fillStyle = p.pop[i % p.pop.length]; x.save(); x.translate(px, py); x.rotate(r() * 3); if (film.concept === "colorful" || film.concept === "rebel") x.fillRect(-z, -z * 0.6, z * 2, z * 1.2); else { x.beginPath(); x.arc(0, 0, z * 0.6, 0, TAU); x.fill(); } x.restore(); } x.globalAlpha = 1; });
  x.save(); x.translate(0, 684); drawTitle(x, film, f, 0.62, 1, W, 660, 0.3, false); x.restore();

  const line = (text: string, y: number, size: number, weight: string, color: string, family = f.body, max = W - 140) => { let n = size; for (;;) { x.font = `${weight} ${n}px ${family}`; if (x.measureText(text).width <= max || n <= 14) break; n -= 1; } x.fillStyle = color; x.fillText(text, W / 2, y, max); };
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  line(input.setName, 1192, 30, "700", p.pale);
  line(people.map((q) => q.name).join("  ·  "), 1236, 25, "700", rgba(p.pale, 0.92));
  line(`${words.directed} ${words.director}`, 1272, 21, "600", rgba(p.pale, 0.78));
  x.fillStyle = p.hot; x.fillRect(W / 2 - 34, 1290, 68, 4);
  line(film.site, 1326, 24, "800", p.pale);
  // Who it is by, over everything; the mark of a video at its left.
  x.font = `400 44px ${display}`; const mv = x.measureText("MV").width + 30, name = [...film.group.toUpperCase()].join("\u200a\u200a"); let n = 60; for (; n > 24; n -= 2) { x.font = `400 ${n}px ${display}`; if (x.measureText(name).width <= W - 160 - mv) break; }
  const wide = mv + 22 + x.measureText(name).width, left = (W - wide) / 2; x.textAlign = "left"; x.fillStyle = p.pale; x.fillText(name, left + mv + 22, 66 + n * 0.36);
  x.beginPath(); x.roundRect(left, 36, mv, 60, 10); x.fill(); x.fillStyle = p.ink; x.font = `400 44px ${display}`; x.fillText("MV", left + 15, 82);
  // Paper: a little grain and a thin edge.
  if (p.grain > 0.02) { const [n, q] = canvas(160, 160), d = q.createImageData(160, 160), r = seeded(9); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); x.globalCompositeOperation = "overlay"; x.globalAlpha = p.grain * 1.5; x.fillStyle = x.createPattern(n, "repeat")!; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; n.width = 0; }
  clearShelf(shelf);
  return view;
}
export const posterFile = async (input: PosterInput, name: string): Promise<File> => {
  const view = await drawPoster(input), blob = await new Promise<Blob | null>((done) => { view.toBlob(done, "image/png"); });
  view.width = 0;
  if (!blob) throw new Error("png failed");
  return new File([blob], name, { type: "image/png" });
};
