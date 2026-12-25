import type { StaffId } from "../content/facilities-copy";
import { FACE_BOX } from "../face-box";
import type { Concept } from "../debut";
import type { Expression } from "../expressions";

/**
 * Where people stand in a photo, in units of a picture 1000 wide. Heads come first: `x`, `y` is the middle of
 * the face and `half` half of its height, so everybody has a natural size whatever the framing of her
 * illustration; the body follows and always runs out of the picture at the bottom.
 */
export type Who = { kind: "trainee"; face: number; /** Fase 2: in the stage clothes of this concept. */ outfit?: Concept } | { kind: "mentor" } | { /** Package 5: the leader of NOCTYRA, in the corridor. */ kind: "guest" } | { kind: "staff"; id: StaffId };
export type Figure = { who: Who; expression: Expression; x: number; y: number; half: number; rot: number };

/** Size of each illustration and its face: middle x, middle y, chin. */
type Frame = { w: number; h: number; box: readonly [number, number, number] };
const STAFF: Record<StaffId, Frame> = {
  "do-yeram": { w: 444, h: 591, box: [218, 214, 288] }, "gil-dongpil": { w: 535, h: 583, box: [275, 189, 253] }, "ham-jiwook": { w: 502, h: 602, box: [226, 173, 240] },
  "heo-miran": { w: 472, h: 606, box: [229, 205, 286] }, "kwak-junseong": { w: 396, h: 590, box: [202, 141, 211] }, "noh-haejin": { w: 431, h: 590, box: [231, 152, 224] },
  "tak-eunbyul": { w: 493, h: 608, box: [227, 314, 408] }, "wi-danbi": { w: 402, h: 586, box: [185, 140, 212] },
};
export function frameOf(who: Who): Frame {
  if (who.kind === "staff") return STAFF[who.id];
  return { w: 448, h: 608, box: who.kind === "mentor" ? [206, 197, 273] : who.kind === "guest" ? [168, 146, 232] : FACE_BOX[who.face] ?? FACE_BOX[0] };
}

/** Places for 1 to 7 heads, the main one first: x and y in half faces from the middle, y down; `s` size; `r` lean. */
const SPOTS: Record<number, [x: number, y: number, s: number, r: number][]> = {
  1: [[0, 0, 1, 0]],
  2: [[-0.98, 0.1, 1, 4], [1.02, 0, 0.98, -4]],
  3: [[0, 0.45, 1.05, 0], [-1.95, -0.25, 0.96, 4], [1.95, -0.2, 0.96, -4]],
  4: [[-0.98, 0.5, 1.03, 2], [1.02, 0.55, 1, -2], [-2.75, -0.35, 0.94, 5], [2.75, -0.3, 0.94, -5]],
  5: [[0, 0.7, 1.05, 0], [-2.1, 0.55, 1, 4], [2.1, 0.6, 1, -4], [-1.08, -1.35, 0.9, 2], [1.1, -1.4, 0.9, -2]],
  6: [[0.05, 0.75, 1.05, 0], [-2.1, 0.6, 1, 4], [2.15, 0.65, 1, -4], [-3.05, -1.15, 0.9, 5], [-1.02, -1.45, 0.9, 1], [1.12, -1.4, 0.9, -2]],
  7: [[0, 0.8, 1.05, 0], [-2.1, 0.65, 1, 4], [2.1, 0.7, 1, -4], [-1.02, -1.45, 0.9, 1], [1.02, -1.4, 0.9, -1], [-3.05, -1.2, 0.9, 5], [3.05, -1.15, 0.9, -5]],
};
/** Bigger heads for fewer people: half a face when the group fills the width. */
const HALF = [0, 190, 160, 132, 122, 126, 118, 116];

export function arrange(cast: Who[], face: (i: number) => Expression, o: { h: number; x?: number; y?: number; size?: number; rot?: number } ): Figure[] {
  const people = cast.slice(0, 7), n = people.length;
  if (!n) return [];
  const half = HALF[n] * (o.size ?? 1), y0 = o.y ?? o.h * 0.5;
  const list = SPOTS[n].map(([x, y, s, r], i): Figure => {
    const who = people[i], { h, box } = frameOf(who), big = half * s, k = big / (box[2] - box[1]);
    // The body has to reach the bottom edge: a short picture goes down a little.
    const at = Math.max(y0 + y * half, y < -1 ? 0 : o.h + 12 - (h - box[1]) * k);
    return { who, expression: face(i), x: (o.x ?? 500) + x * half, y: at, half: big, rot: r + (o.rot ?? 0) };
  });
  // Far ones first; the main one is the last to be painted.
  return list.sort((a, b) => a.y - b.y || a.half - b.half);
}

/** The top of the head, for hats. */
export const crownOf = (f: Figure) => ({ x: f.x, y: f.y - f.half * 1.42, s: f.half / 100, rot: f.rot });
