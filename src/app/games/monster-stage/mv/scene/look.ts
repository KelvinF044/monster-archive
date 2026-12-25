import type { Concept } from "../../debut.ts";
import type { MvSet } from "../../mv.ts";

/**
 * Light of the music video. Each place lights the people (`SET_LIGHT`), and each concept has its own film (`FILM_LOOK`):
 * colours of the copy, grain, frame, words. Pure data: everything that paints reads from here.
 */
export type SetLight = {
  /** Light over the figure, from the face to the waist (multiply). */
  face: string; body: string; low: string;
  /** Edge light from the left and from the right. */
  left: string; right: string;
  /** Colour of the air: haze, glow behind the heads, light over the floor. */
  air: string; glow: string;
  /** Paint of the far background for whatever is drawn in front of it. */
  ink: string;
  /** How strong the edge light is. */
  rim: number;
};
export const SET_LIGHT: Record<MvSet, SetLight> = {
  ballroom: { face: "#eef2ff", body: "#a9b8e6", low: "#39457c", left: "#ffffff", right: "#7f9df0", air: "#a9c0ff", glow: "#dfe9ff", ink: "#0b1126", rim: 1 },
  warehouse: { face: "#f3d9d4", body: "#a98088", low: "#2a1119", left: "#fff1ea", right: "#ff2436", air: "#ff5a4a", glow: "#ffd9cf", ink: "#0a0507", rim: 1 },
  laundry: { face: "#fbeaff", body: "#d3b2ef", low: "#5b3f98", left: "#ff7ad1", right: "#66dcff", air: "#c98bff", glow: "#ffb9ec", ink: "#140a30", rim: 0.9 },
  rink: { face: "#fff0d8", body: "#eebf92", low: "#7a2f20", left: "#ffd98f", right: "#ff7a3a", air: "#ffb45a", glow: "#ffe3a6", ink: "#2a0a12", rim: 0.95 },
  clouds: { face: "#ffffff", body: "#dfe0fb", low: "#93a6e2", left: "#fff4cf", right: "#ffc3ea", air: "#ffe0f4", glow: "#fff6da", ink: "#2c3a7a", rim: 0.8 },
  rooftop: { face: "#e9e8ff", body: "#a3a6ee", low: "#343899", left: "#ffc46e", right: "#8fb0ff", air: "#8f9bff", glow: "#ffd9a0", ink: "#0b0c36", rim: 1 },
  platform: { face: "#eef6ee", body: "#94beb8", low: "#164347", left: "#ffd680", right: "#6ff0e0", air: "#6fd6cc", glow: "#ffe3a0", ink: "#04181a", rim: 1 },
  arcade: { face: "#f3e9ff", body: "#b9a6ee", low: "#35237c", left: "#ff5fa8", right: "#58e6ff", air: "#9a6bff", glow: "#8fe9ff", ink: "#0c0628", rim: 1 },
};

export type FilmLook = {
  /** Two colours that the film leans to: shadows and lights (soft-light over the whole picture). */
  shade: string; light: string; tint: number;
  /** Deep colour of the borders, and how dark they are. */
  edge: string; vignette: number;
  grain: number;
  /** Bars of cinema, in part of the height, on wide windows. */
  bars: number;
  /** Colour of the flash of a cut, and of the light that leaks into the film. */
  flash: string; leaks: [string, string];
  /** Strong, light and ink colours of the words and of the graphic pictures. */
  hot: string; pale: string; ink: string; pop: string[];
};
export const FILM_LOOK: Record<Concept, FilmLook> = {
  elegant: { shade: "#1c2f66", light: "#e8efff", tint: 0.34, edge: "#040817", vignette: 0.62, grain: 0.05, bars: 0.075, flash: "#ffffff", leaks: ["#cfe0ff", "#f6eccb"], hot: "#dfe9fb", pale: "#ffffff", ink: "#0a1026", pop: ["#ffffff", "#cfdcf5", "#9db7e8", "#f6eccb"] },
  rebel: { shade: "#3a0410", light: "#ffd2c4", tint: 0.42, edge: "#060204", vignette: 0.7, grain: 0.1, bars: 0.06, flash: "#ffe9e4", leaks: ["#ff2638", "#ff8a3a"], hot: "#ff2638", pale: "#ffe9e4", ink: "#0a0406", pop: ["#ff2638", "#f3e6e2", "#0a0406", "#ff6a2b"] },
  colorful: { shade: "#5a1fb0", light: "#fff3b8", tint: 0.24, edge: "#2c0f5e", vignette: 0.26, grain: 0.03, bars: 0, flash: "#fffbe8", leaks: ["#ff4fa3", "#ffcf2e"], hot: "#ff2f92", pale: "#fffbe8", ink: "#1a1040", pop: ["#ff4fa3", "#ffcf2e", "#1fb0ff", "#22c99a", "#7b4dff"] },
  retro: { shade: "#5a1a2c", light: "#ffd48a", tint: 0.46, edge: "#1c0509", vignette: 0.52, grain: 0.13, bars: 0, flash: "#fff1d2", leaks: ["#ff8a2b", "#ffd27a"], hot: "#ffb52e", pale: "#fff1d2", ink: "#2e0712", pop: ["#ffbe4a", "#e2571e", "#c22f2f", "#fff1d2"] },
  dreamy: { shade: "#4a48b8", light: "#ffe3f6", tint: 0.36, edge: "#2a2660", vignette: 0.34, grain: 0.04, bars: 0, flash: "#fff6fd", leaks: ["#ffc6ea", "#bdeaff"], hot: "#f3c6ff", pale: "#ffffff", ink: "#2a2660", pop: ["#fff3c4", "#cfc4ff", "#bdeaff", "#ffd3ee"] },
};

export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const out3 = (k: number) => 1 - (1 - clamp(k)) ** 3;
export const loop = (v: number, n: number) => ((v % n) + n) % n;
/** Always the same number between 0 and 1 for the same `i` and `k`. */
export const hash = (i: number, k = 1) => {
  let h = Math.imul((i * 1024) | 0, 0x9e3779b1) ^ Math.imul(((k * 1024) | 0) + 77, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
export const seedOf = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
