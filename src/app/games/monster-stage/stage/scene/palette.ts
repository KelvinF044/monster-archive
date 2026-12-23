import type { SongStyle } from "../contract.ts";

/**
 * Light and set colours of the stage, one family per song style, all close to the game's identity
 * (violet night, hot pink). `beams` are the moving lights, `led` the wall behind the performers.
 */
export type Palette = {
  style: SongStyle;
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
