import type { Venue } from "../contract.ts";

/** Where everything stands on the screen, in CSS pixels. The lower third belongs to the notes. */
export type Layout = {
  W: number;
  H: number;
  portrait: boolean;
  venue: Venue;
  /** Performers: height of the cutout, its bottom edge, and the x of each one. */
  ph: number;
  base: number;
  xs: number[];
  sizes: number[];
  /** Back edge of the stage floor. */
  horizon: number;
  /** LED wall. */
  wall: { x: number; y: number; w: number; h: number };
  truss: number;
  /** Radius of a head in the audience. */
  unit: number;
};

export function makeLayout(W: number, H: number, venue: Venue, count: number): Layout {
  const portrait = W / H < 0.86;
  const ph = portrait ? Math.min(H * 0.375, W * 0.84) : Math.min(H * 0.535, W * 0.42);
  const base = H * (portrait ? 0.655 : 0.725);
  const horizon = base - ph * (portrait ? 0.42 : 0.4);
  const spread = portrait ? 0.348 : Math.min(0.24, (ph * 0.68) / W);
  const boost = count === 1 ? 1.12 : count === 2 ? 1.05 : 1;
  const xs = count === 1 ? [W / 2] : count === 2 ? [W * (0.5 - spread * 0.66), W * (0.5 + spread * 0.66)] : [W * (0.5 - spread), W * 0.5, W * (0.5 + spread)];
  const sizes = count === 3 ? portrait ? [0.87, 0.98, 0.87] : [0.94, 1.04, 0.94] : [boost, boost];
  const small = venue === "showcase";
  const wallW = portrait ? W * (small ? 0.94 : 1.16) : Math.min(W * (small ? 0.52 : 0.64), H * (small ? 0.98 : 1.2));
  const wallTop = H * (portrait ? 0.105 : 0.075);
  return {
    W, H, portrait, venue, ph: ph, base, xs, sizes, horizon,
    wall: { x: (W - wallW) / 2, y: wallTop, w: wallW, h: horizon - wallTop - (small ? ph * 0.06 : 0) },
    truss: H * (portrait ? 0.055 : 0.03),
    unit: Math.min(W * 0.058, H * 0.03) * (venue === "hall" ? 0.9 : 1.08),
  };
}
