import type { Palette } from "./palette.ts";
import { rgba } from "./palette.ts";

/**
 * Fase 2: the four music shows of package 4, and the theatre of the fan club meeting of package 5. Each one is a painting behind the seven, with the lamps of the painting drawn
 * again in code so they follow the music. For everything else (places, audience, truss) a show is a "hall".
 */
export const SHOW_VENUES = ["votes", "plays", "live", "grand", "meeting"] as const;
export type ShowVenue = (typeof SHOW_VENUES)[number];
/** The show of this venue, or null for the places of before. */
export const showOf = (venue: string): ShowVenue | null => SHOW_VENUES.find((v) => v === venue) ?? null;
export const showImage = (show: ShowVenue) => `/games/monster-stage/bg/${show === "meeting" ? show : `show-${show}`}.webp`;

/** Painted lamps, in the pixels of each painting (1344 x 768): x, y, size of the glow, colour. */
export const SHOW_LAMPS: Record<ShowVenue, [x: number, y: number, r: number, colour: string][]> = {
  votes: [[78, 60, 100, "#ff6fb4"], [190, 105, 70, "#ff6fb4"], [262, 60, 70, "#ff6fb4"], [322, 134, 70, "#ff6fb4"], [444, 48, 66, "#ff6fb4"], [588, 10, 90, "#ff6fb4"], [722, 34, 66, "#ff6fb4"], [826, 60, 66, "#ff6fb4"], [1026, 146, 66, "#ff6fb4"], [1076, 76, 66, "#ff6fb4"], [1148, 112, 70, "#ff6fb4"], [1272, 60, 100, "#ff6fb4"], [118, 462, 90, "#ffd9a0"], [220, 446, 80, "#ffd9a0"], [436, 458, 80, "#ffd9a0"], [838, 474, 80, "#ffd9a0"], [1110, 458, 90, "#ffd9a0"], [1196, 452, 70, "#ffd9a0"]],
  plays: [[50, 460, 230, "#3bd0ff"], [146, 400, 170, "#46a0ff"], [150, 150, 150, "#a56bff"], [270, 440, 120, "#5a8bff"], [340, 300, 110, "#a56bff"], [430, 500, 90, "#5a8bff"], [1294, 460, 230, "#e06bff"], [1200, 400, 170, "#6b8bff"], [1190, 150, 150, "#d06bff"], [1074, 440, 120, "#5a8bff"], [1004, 300, 110, "#d06bff"], [914, 500, 90, "#5a8bff"]],
  live: [[640, 232, 260, "#ff7a4a"], [340, 215, 170, "#ff8a5a"], [960, 215, 170, "#ff8a5a"], [1250, 400, 190, "#ff6a4a"]],
  grand: [[250, 62, 170, "#ffd98a"], [408, 66, 100, "#ffd98a"], [668, 158, 140, "#ffd98a"], [668, 306, 90, "#ffe6b0"], [940, 66, 100, "#ffd98a"], [1090, 62, 170, "#ffd98a"], [474, 214, 70, "#ffd98a"], [870, 214, 70, "#ffd98a"], [668, 414, 60, "#ffe6b0"], [310, 336, 80, "#ffc46a"], [1026, 336, 80, "#ffc46a"], [668, 520, 190, "#fff3d6"]],
  // The paper hearts of the ceiling and the wide screen, which breathes behind the seven.
  meeting: [[674, 300, 330, "#ffe9d2"], [470, 300, 230, "#ffc2e2"], [878, 300, 230, "#c9b0ff"], [190, 60, 90, "#ffb7dc"], [318, 98, 80, "#ffb7dc"], [458, 22, 90, "#ffb7dc"], [664, 100, 90, "#ffb7dc"], [880, 22, 90, "#ffb7dc"], [1036, 104, 80, "#ffb7dc"], [1180, 50, 90, "#ffb7dc"]],
};

/**
 * `floor`: row of the painting where the back of our stage begins. `cover`: how much of the window one painting fills (the
 * rest is the same one in a mirror, so the ceiling is not lost on a wide window). `tiny`: small bulbs that twinkle.
 */
type SetPlan = { floor: number; cover: number; shade: number; tiny: [number, number][]; night: string; ambient: string; haze: [string, string]; beams: [string, string]; rim: string };
const row = (xs: number[], y: number): [number, number][] => xs.map((x) => [x, y]);
export const SHOW_SET: Record<ShowVenue, SetPlan> = {
  votes: { floor: 332, cover: 1, shade: 0.5, tiny: [], night: "#12041c", ambient: "#3a0f38", haze: ["#ff5fa8", "#ffb08a"], beams: ["#ff8cc4", "#ffd9ec"], rim: "#ff9fd0" },
  plays: { floor: 556, cover: 0.84, shade: 0.42, tiny: [], night: "#070620", ambient: "#1d1c66", haze: ["#5a6bff", "#46d4ff"], beams: ["#6fdcff", "#a58bff"], rim: "#7fe4ff" },
  live: { floor: 470, cover: 0.86, shade: 0.4, tiny: [...row([228, 306, 382, 454, 531, 605, 676, 751, 824, 890, 962, 1038, 1106], 182), ...row([370, 428, 474, 580, 630, 676, 724, 769, 818, 869, 912, 962], 252)], night: "#0b0c12", ambient: "#243844", haze: ["#ff8a5a", "#ffc48a"], beams: ["#ffb06a", "#ff6a4a"], rim: "#ffb27a" },
  grand: { floor: 650, cover: 0.66, shade: 0.34, tiny: row([210, 250, 290, 1050, 1090, 1130, 640, 668, 700], 48), night: "#0b0822", ambient: "#2f2460", haze: ["#b08bff", "#ffe0a0"], beams: ["#ffe9b8", "#c4a8ff"], rim: "#ffe2a0" },
  meeting: { floor: 486, cover: 0.9, shade: 0.2, tiny: [...row([382, 440, 520, 580, 760, 820, 906, 966], 86), ...row([240, 276, 1100, 1130], 72)], night: "#1a0d38", ambient: "#4a2c74", haze: ["#ff9fd0", "#ffd9a8"], beams: ["#ffe6c4", "#ffb7e0"], rim: "#ffd0ea" },
};
/** The concept of the group stays in the clothes, the platform and the confetti; the air and the first two lamps are of the show. */
export function showPalette(pal: Palette, show: ShowVenue): Palette {
  const p = SHOW_SET[show];
  return { ...pal, night: p.night, ambient: p.ambient, haze: p.haze, beams: [p.beams[0], p.beams[1], pal.beams[0]], rims: [p.rim, pal.rims[1], pal.rims[2], p.rim] };
}

/** The painting of the meeting was made from the seats. Here the camera is over the audience, so the chairs and their cards leave the picture: the wall comes down to the wooden stage. */
export function clearSeats(b: CanvasRenderingContext2D) {
  const wall = b.createLinearGradient(0, 330, 0, 462);
  wall.addColorStop(0, "rgba(197,145,167,0)"); wall.addColorStop(0.22, "#cb98ac"); wall.addColorStop(1, "#dba9b8");
  for (const [x0, x1] of [[0, 292], [1054, 1344]]) {
    b.fillStyle = wall; b.fillRect(x0, 330, x1 - x0, 132);
    b.fillStyle = "#eccdb6"; b.fillRect(x0, 460, x1 - x0, 308);
    b.fillStyle = "#1c1024"; b.fillRect(x0, 459, x1 - x0, 3);
  }
  b.fillStyle = "#eccdb6"; b.fillRect(292, 462, 290, 306); b.fillRect(868, 462, 186, 306);
}

/** Where a point of the painting is on the stage. */
export type Fit = { x: number; y: number; s: number };
/** Paints the set and returns where it is. `x` is already moved: (0, 0) is the corner of the window. */
export function paintShow(b: CanvasRenderingContext2D, img: CanvasImageSource, show: ShowVenue, pal: Palette, box: { W: number; H: number; mx: number; my: number; horizon: number; base: number }): Fit {
  const { W, H, mx, my, horizon, base } = box, p = SHOW_SET[show], s = Math.max((horizon + my) / p.floor, ((W + mx * 2) * p.cover) / 1344), iw = 1344 * s, ih = 768 * s, ix = W / 2 - 672 * s, iy = horizon - p.floor * s;
  b.drawImage(img, ix, iy, iw, ih);
  for (const side of [-1, 1]) if (side < 0 ? ix > -mx : ix + iw < W + mx) { b.save(); b.translate(side < 0 ? ix : ix + iw, 0); b.scale(-1, 1); b.drawImage(img, side < 0 ? 0 : -iw, iy, iw, ih); b.restore(); }
  // The room is darker than the painting, and darkest behind the faces: the seven are the light.
  const air = b.createLinearGradient(0, -my, 0, base);
  air.addColorStop(0, rgba(pal.night, 0.1)); air.addColorStop(0.45, rgba(pal.night, p.shade * 0.55)); air.addColorStop(0.8, rgba(pal.night, p.shade)); air.addColorStop(1, rgba(pal.night, Math.min(0.9, p.shade + 0.3)));
  b.fillStyle = air; b.fillRect(-mx, -my, W + mx * 2, H + my * 2);
  const under = iy + ih;
  if (under < H + my) { b.fillStyle = pal.night; b.fillRect(-mx, under - 1, W + mx * 2, H + my - under + 1); }
  const deep = b.createLinearGradient(0, base - H * 0.1, 0, base + H * 0.06);
  deep.addColorStop(0, rgba(pal.night, 0)); deep.addColorStop(1, rgba(pal.night, 0.92));
  b.fillStyle = deep; b.fillRect(-mx, base - H * 0.1, W + mx * 2, H + my - base + H * 0.1);
  return { x: ix, y: iy, s };
}
