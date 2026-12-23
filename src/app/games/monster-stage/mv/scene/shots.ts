import type { Film, FilmPerson, Shot } from "../contract.ts";
import { clamp, ease, hash, lerp, seedOf } from "./look.ts";
import type { View } from "./places.ts";

/**
 * The direction: where everybody stands in each shot, and how the lens moves. Pure numbers, from the film alone. Two shots of
 * the same scene never have the same composition; wide and tall windows have their own.
 */
export type Mode = "face" | "tilt" | "card" | "band" | "bust" | "body";
export type Mark = {
  person: FilmPerson; id: number;
  /** Middle of the face (bust) or the feet (body), in parts of the window; `u`: half of her face in parts of the short side; `z`: how far behind the front row. */
  x: number; y: number; u: number; z: number;
  flip: boolean; /** Beats of delay, for the wave. */ late: number; dim: number;
};
export type Plan = { shot: Shot; n: number; /** Order inside the scene. */ take: number; mode: Mode; dir: 1 | -1; marks: Mark[] };

const place = (people: FilmPerson[], at: [x: number, y: number, u: number, z: number][], late: (i: number) => number, flip: (i: number) => boolean): Mark[] =>
  people.slice(0, at.length).map((person, i) => ({ person, id: seedOf(person.id), x: at[i][0], y: at[i][1], u: at[i][2], z: at[i][3], flip: flip(i), late: late(i), dim: at[i][3] * 0.5 }));

function marksOf(shot: Shot, mode: Mode, dir: 1 | -1, tall: boolean, take: number): Mark[] {
  const { people } = shot, n = people.length, no = () => false;
  if (mode === "card") return place(people, [tall ? [0.5, 0.45, 0.235, 0] : [0.5, 0.47, 0.205, 0]], () => 0, no);
  if (mode === "tilt") return place(people, [tall ? [0.5 + dir * 0.05, 0.44, 0.27, 0] : [0.5 + dir * 0.15, 0.49, 0.25, 0]], () => 0, () => dir > 0);
  if (mode === "band") return place(people, [tall ? [0.5, 0.5, 0.4, 0] : [0.5, 0.52, 0.44, 0]], () => 0, no);
  if (mode === "face") return place(people, [tall ? [0.5 - dir * 0.04, 0.42, 0.235, 0] : [0.5 - dir * 0.13, 0.46, 0.215, 0]], () => 0, () => dir < 0);
  if (mode === "bust" && shot.size === "wide" && n <= 3) {
    // Few of them in a wide shot: from the waist up and further away, so the place is seen and the faces still are the drawing.
    if (n === 1) return place(people, [tall ? [0.5, 0.6, 0.135, 0] : [0.5 - dir * 0.16, 0.6, 0.115, 0]], () => 0, () => dir < 0);
    if (n === 2) return place(people, tall ? [[0.5 - dir * 0.2, 0.62, 0.13, 0], [0.5 + dir * 0.21, 0.58, 0.122, 0.2]] : [[0.5 - dir * 0.15, 0.61, 0.114, 0], [0.5 + dir * 0.13, 0.59, 0.108, 0.15]], (i) => i * 0.12, (i) => (i ? dir > 0 : dir < 0));
    return place(people, tall ? [[0.5, 0.63, 0.13, 0], [0.19, 0.6, 0.115, 0.2], [0.81, 0.6, 0.115, 0.2]] : [[0.5, 0.61, 0.114, 0], [0.27, 0.6, 0.106, 0.15], [0.73, 0.6, 0.106, 0.15]], (i) => i * 0.1, (i) => i === 2);
  }
  if (mode === "bust") {
    if (n === 1) return place(people, [tall ? [0.5, 0.42, 0.165, 0] : [0.5 - dir * 0.12, 0.44, 0.155, 0]], () => 0, () => dir < 0);
    if (n === 2) return place(people, tall ? [[0.5 - dir * 0.17, 0.52, 0.155, 0], [0.5 + dir * 0.2, 0.34, 0.125, 0.5]] : [[0.5 - dir * 0.16, 0.48, 0.145, 0], [0.5 + dir * 0.17, 0.4, 0.122, 0.5]], (i) => i * 0.12, (i) => (i ? dir > 0 : dir < 0));
    if (n === 3) return place(people, tall ? [[0.5, 0.56, 0.15, 0], [0.24, 0.37, 0.12, 0.5], [0.76, 0.37, 0.12, 0.5]] : [[0.5, 0.5, 0.142, 0], [0.24, 0.42, 0.118, 0.5], [0.76, 0.42, 0.118, 0.5]], (i) => i * 0.1, (i) => i === 2);
    // All of them, waist up: three in front, the rest between their shoulders.
    const wide: [number, number, number, number][] = [[0.5, 0.6, 0.112, 0], [0.24, 0.62, 0.106, 0.1], [0.76, 0.62, 0.106, 0.1], [0.37, 0.41, 0.088, 0.6], [0.63, 0.41, 0.088, 0.6], [0.11, 0.44, 0.084, 0.7], [0.89, 0.44, 0.084, 0.7]];
    const high: [number, number, number, number][] = [[0.5, 0.62, 0.13, 0], [0.19, 0.65, 0.118, 0.1], [0.81, 0.65, 0.118, 0.1], [0.34, 0.47, 0.102, 0.6], [0.67, 0.47, 0.102, 0.6], [0.13, 0.38, 0.09, 0.8], [0.86, 0.38, 0.09, 0.8]];
    return place(people, tall ? high : wide, (i) => Math.abs(i % 2 ? i : -i) * 0.07, (i) => i === 2 || i === 4);
  }
  const wide: [number, number, number, number][] = n === 1 ? [[0.5 - dir * 0.14, 0.95, 0.062, 0]] : n === 2 ? [[0.5 - dir * 0.13, 0.95, 0.06, 0], [0.5 + dir * 0.13, 0.93, 0.057, 0.15]] : n === 3 ? [[0.5, 0.955, 0.06, 0], [0.29, 0.925, 0.054, 0.3], [0.71, 0.925, 0.054, 0.3]]
    : take % 2 ? [[0.5, 0.96, 0.056, 0], [0.345, 0.935, 0.051, 0.25], [0.655, 0.935, 0.051, 0.25], [0.21, 0.915, 0.047, 0.5], [0.79, 0.915, 0.047, 0.5], [0.09, 0.9, 0.044, 0.75], [0.91, 0.9, 0.044, 0.75]]
      : [[0.5, 0.965, 0.057, 0], [0.27, 0.965, 0.056, 0.02], [0.73, 0.965, 0.056, 0.02], [0.385, 0.9, 0.046, 0.6], [0.615, 0.9, 0.046, 0.6], [0.155, 0.9, 0.046, 0.6], [0.845, 0.9, 0.046, 0.6]];
  const high: [number, number, number, number][] = n === 1 ? [[0.5, 0.88, 0.075, 0]] : n === 2 ? [[0.32, 0.9, 0.072, 0], [0.68, 0.875, 0.069, 0.15]] : n === 3 ? [[0.5, 0.91, 0.07, 0], [0.22, 0.86, 0.062, 0.3], [0.78, 0.86, 0.062, 0.3]]
    : [[0.5, 0.93, 0.066, 0], [0.2, 0.905, 0.06, 0.15], [0.8, 0.905, 0.06, 0.15], [0.35, 0.8, 0.049, 0.6], [0.65, 0.8, 0.049, 0.6], [0.12, 0.775, 0.045, 0.8], [0.88, 0.775, 0.045, 0.8]];
  return place(people, tall ? high : wide, (i) => (take % 2 ? i * 0.09 : 0), no);
}

/** Every shot of the film with its composition. */
export function planShots(film: Film, tall: boolean): Plan[] {
  const takes = [0, 0, 0, 0], wides = [0, 0, 0, 0], beat = film.song.beat;
  let cards = 0;
  return film.shots.map((shot, n) => {
    const s = shot.scene % 4, take = takes[s]++, dir = ((take + s) % 2 ? 1 : -1) as 1 | -1, long = shot.end - shot.start, loud = shot.moment === "chorus" || shot.moment === "finale";
    let mode: Mode;
    if (shot.size === "close") {
      // At its loudest the song gives up the place for a second: pure colour, or only her eyes.
      if (loud && shot.energy >= 2 && long < beat * 3.2 && cards < 3 && take % 2) { mode = cards % 2 ? "band" : "card"; cards += 1; } else mode = take % 3 === 1 || (shot.energy > 2 && take % 2) ? "tilt" : "face";
    } else if (shot.size === "medium") mode = "bust";
    // From head to feet only when they dance together, and behind the title.
    else mode = n > 0 && (shot.people.length <= 3 || wides[s] % 2) ? "bust" : "body";
    if (shot.size === "wide") wides[s] += 1;
    return { shot, n, take, mode, dir, marks: marksOf(shot, mode, dir, tall, take) };
  });
}

export type Lens = { view: View; /** How much closer the people are than at the start. */ close: number; slide: number; /** Angle around them, in radians. */ around: number; lift: number };
/** The lens of a moment. Three moves: into them, beside them, around them. It never stops at a cut. */
export function lensAt(p: Plan, k0: number, t: number, b: number, tall: boolean, calm: boolean, shake: number): Lens {
  const { shot, dir, mode } = p, k = lerp(k0, ease(k0), 0.35), e = shot.energy, body = mode === "body", base = body ? 0 : mode === "bust" ? 0.1 : 0.26, half = k - 0.5;
  const out: Lens = { view: { zoom: 1 + base, x: 0, y: body ? (tall ? 0 : 0.02) : -0.02, roll: 0 }, close: 1, slide: 0, around: 0, lift: 0 }, v = out.view;
  if (calm) { v.zoom += k * 0.02; return out; }
  const beatNow = Math.exp(-5.5 * (b - Math.floor(b))) * (e > 1 ? 1 : 0.3), start = (t - shot.start) * 1;
  if (shot.camera === "push") {
    const go = 0.13 + e * 0.045; v.zoom += k * go * 1.1; out.close = 1 + (k - 0.35) * go * (body ? 1 : 0.85); out.lift = k * 0.9; v.y += body ? -k * 0.03 : 0; v.x = dir * half * 0.02;
  } else if (shot.camera === "track") {
    out.slide = dir * half * (0.3 + e * 0.07); v.x = out.slide * (tall ? 1.5 : 0.62); v.zoom += tall ? 0 : 0.13; out.lift = 0.3; v.roll = dir * 0.006;
  } else {
    out.around = dir * half * (0.74 + e * 0.13) * (p.marks.length > 1 ? 0.72 : 1); v.x = out.around * (tall ? 0.62 : 0.3); out.slide = -out.around * 0.34; v.zoom += (tall ? 0.03 : 0.17) + Math.cos(out.around * 2.4) * 0.05; v.roll = -out.around * (body ? 0.05 : 0.085); v.y += Math.abs(half) * 0.03; out.lift = 0.45;
  }
  if (mode === "tilt") v.roll += dir * 0.075;
  // The hit of the cut and of every beat, and the hand of whoever holds the camera.
  v.zoom += beatNow * 0.014 + Math.exp(-start * 9) * 0.05; out.close *= 1 + beatNow * 0.01 + Math.exp(-start * 9) * 0.04;
  v.x += (Math.sin(t * 1.7 + p.n) * 0.003 + Math.sin(t * 7.3) * 0.0022 * shake); v.y += (Math.sin(t * 1.3 + p.n * 2) * 0.003 + Math.sin(t * 8.1) * 0.0025 * shake); v.roll += Math.sin(t * 1.1 + p.n) * 0.003 + Math.sin(t * 6.1) * 0.002 * shake;
  return out;
}

export type Spot = { x: number; y: number; u: number; squash: number; order: number };
/** Where a mark falls on the window with this lens, in pixels. */
export function spotOf(m: Mark, l: Lens, W: number, H: number, body: boolean): Spot {
  const U = Math.min(W, H), tall = H > W, c = Math.cos(l.around), s = Math.sin(l.around), xc = (m.x - 0.5) * (tall ? 1 : 1), z = m.z * (tall ? 0.5 : 0.42) - 0.12;
  const xr = xc * c + z * s, near = 1 + (xc * s - z * (1 - c)) * 0.62, deep = 1 - m.z * 0.35, scale = l.close * near * (1 + (l.close - 1) * (1 - m.z) * 0.6);
  // Tracking: whoever is in front passes faster.
  const x = W * (0.5 + xr * (1 + (l.close - 1) * 0.8) - l.slide * (0.2 + deep * 0.26)), y0 = body ? 0.62 : 0.5, y = H * (y0 + (m.y - y0) * (1 + (scale - 1) * 0.85));
  return { x, y, u: m.u * U * scale, squash: 1 - Math.abs(s) * 0.12, order: near - m.z };
}
export const spread = (id: number, k: number) => clamp(hash(id, k));
