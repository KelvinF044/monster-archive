import type { Concept } from "../../debut.ts";
import type { SongStyle } from "../contract.ts";

/**
 * Light and set colours of the stage, one family per song style, all close to the game's identity
 * (violet night, hot pink). `beams` are the moving lights, `led` the wall behind the performers.
 */
export type Palette = {
  style: SongStyle;
  /** Fase 2: the concept of the group has its own colours, wall and particles; `style` is still how they dance. */
  concept?: Concept;
  /** Moving lights. */
  beams: [string, string, string];
  /** Back light on the performers: from the left, from the right, and the pair used in the chorus. */
  rims: [string, string, string, string];
  /** LED wall: ink, deep, mid, bright, light. */
  led: [string, string, string, string, string];
  /** Darkness of the room, and the colour of the haze over it. */
  night: string;
  ambient: string;
  haze: [string, string];
  /** Lightsticks in the audience. */
  sticks: [string, string, string];
  confetti: string[];
};

export const PALETTES: Record<SongStyle, Palette> = {
  ballad: {
    style: "ballad",
    beams: ["#ffc46b", "#ff7ca8", "#5b7dff"],
    rims: ["#ffb35c", "#7d9bff", "#ff86b4", "#ffd79a"],
    led: ["#0a0c2c", "#23256b", "#a8477f", "#ff9f6e", "#ffe9bf"],
    night: "#070617",
    ambient: "#171338",
    haze: ["#6a5cc7", "#ff9d7a"],
    sticks: ["#ffc658", "#ff86b6", "#ffb088"],
    confetti: ["#ffd27a", "#ff9dc4", "#fff1d6", "#ffb1a0", "#c9b6ff"],
  },
  dance: {
    style: "dance",
    beams: ["#ff2e88", "#8b5cf6", "#27d3ff"],
    rims: ["#ff4b9b", "#37d6ff", "#b07bff", "#ff8ac0"],
    led: ["#0c0528", "#3a12a0", "#c81fa8", "#ff5fa8", "#c9f6ff"],
    night: "#08041a",
    ambient: "#1b0d3f",
    haze: ["#7b3cff", "#ff3f9c"],
    sticks: ["#ff6fb3", "#b18cff", "#7fe7ff"],
    confetti: ["#ff2e88", "#8b5cf6", "#27d3ff", "#ffe3f1", "#fde68a"],
  },
  hiphop: {
    style: "hiphop",
    beams: ["#ff9a1f", "#ff3340", "#b8f53c"],
    rims: ["#ffa62b", "#b6f23a", "#ff4a44", "#ffcf5c"],
    led: ["#12060c", "#5a0f1f", "#e02a2f", "#ff9a1f", "#eaff8f"],
    night: "#0a050e",
    ambient: "#26101f",
    haze: ["#a02a3c", "#ff9a3a"],
    sticks: ["#ffb347", "#d8ff6b", "#ff7a66"],
    confetti: ["#ff9a1f", "#ff3340", "#c6ff4a", "#fff0c2", "#8b5cf6"],
  },
};

export const CONCEPT_PALETTES: Record<Concept, Omit<Palette, "style">> = {
  elegant: {
    concept: "elegant", beams: ["#f2f6ff", "#8fb4ff", "#c4b4ff"], rims: ["#ffffff", "#8fb6ff", "#dfe9ff", "#b9a8ff"], led: ["#060a18", "#1b2c5c", "#5b80c4", "#bcd0f4", "#ffffff"],
    night: "#05070f", ambient: "#131c38", haze: ["#7a97d8", "#c9d6f5"], sticks: ["#ffffff", "#bcd2ff", "#d8ccff"], confetti: ["#ffffff", "#cfdcf5", "#9db7e8", "#e9e2ff", "#f6eccb"],
  },
  rebel: {
    concept: "rebel", beams: ["#ff2330", "#f3f5fb", "#ff6a2b"], rims: ["#ff2a36", "#e8eefb", "#ff5a3c", "#ff2a36"], led: ["#080407", "#4a0a14", "#c81224", "#ff4433", "#fff3ec"],
    night: "#060306", ambient: "#210b13", haze: ["#8a1826", "#4a4f66"], sticks: ["#ff4040", "#ffe2da", "#ff8a5a"], confetti: ["#ff2330", "#2a2630", "#eef1f6", "#a0162a", "#ff6a2b"],
  },
  colorful: {
    concept: "colorful", beams: ["#ff4d93", "#ffd02e", "#2bb0f7"], rims: ["#ff6fb0", "#55caff", "#ffd84a", "#8fe36b"], led: ["#2c1274", "#7a2fe0", "#ff4d93", "#ffd02e", "#fffbe6"],
    night: "#110526", ambient: "#3c1964", haze: ["#ff6fb0", "#45b8ff"], sticks: ["#ff7ab8", "#ffe066", "#6fd0ff"], confetti: ["#ff4d93", "#ffd02e", "#2bb0f7", "#5fe08a", "#9a6bff"],
  },
  retro: {
    concept: "retro", beams: ["#ff8a2b", "#ffd27a", "#e5484d"], rims: ["#ffb74f", "#ff6a3a", "#ffdf9a", "#e5484d"], led: ["#260b16", "#7d1f2c", "#de5230", "#ffa53c", "#ffecc8"],
    night: "#12060b", ambient: "#3b1521", haze: ["#c2542f", "#ffb45a"], sticks: ["#ffb347", "#ffe0a3", "#ff7a5c"], confetti: ["#ff8a2b", "#ffe9c0", "#a8243f", "#2f8f8a", "#ffc24a"],
  },
  dreamy: {
    concept: "dreamy", beams: ["#b9a6ff", "#9fe0ff", "#ffc4ea"], rims: ["#cdbcff", "#a8ecff", "#ffd0ec", "#dcd0ff"], led: ["#0f123e", "#3a409a", "#8d88e8", "#cfc4ff", "#fffdf6"],
    night: "#090a22", ambient: "#23285c", haze: ["#8a86e0", "#ffc2e4"], sticks: ["#d8ccff", "#bdeaff", "#ffd3ee"], confetti: ["#fff3c4", "#cfc4ff", "#bdeaff", "#ffd3ee", "#ffffff"],
  },
};

export type Rgb = [number, number, number];
export const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const rgba = (hex: string, a: number) => {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
export const mix = (a: string, b: string, k: number) => {
  const x = rgb(a), y = rgb(b);
  const c = x.map((v, i) => Math.round(v + (y[i] - v) * k));
  return `#${((c[0] << 16) | (c[1] << 8) | c[2]).toString(16).padStart(6, "0")}`;
};
