import { STAFF_CANDIDATES, type StaffId } from "../content/facilities-copy";
import type { Expression } from "../expressions";
import type { Memory, MemoryId } from "../memories";
import { arrange, crownOf, type Figure, type Who } from "./arrange";
import { FAN_COLORS, FAN_TONES, type FanColor } from "../road";
import { CONCEPTS, type Concept } from "../debut";
import { SETS, type MvSet } from "../mv";
import { SHOWS, type ShowId } from "../promo";
import { trophyArt } from "../screens/promo/trophy-art";
import * as P from "./props";
import * as F from "./props-f2";

/**
 * The photos, as data: a place, things behind, people, things in front, light and the colour of the film.
 * memories/draw.ts paints them, on the page and in the saved image. Everything is measured in a picture 1000
 * wide and `h` high.
 */
export type Blend = "source-over" | "screen" | "multiply" | "soft-light" | "overlay";
export type Scene = {
  h: number;
  /** Picture of the game, the point of it that stays in the middle (0..1), how close, and how far from the lens (blur). */
  bg: { src: string; x: number; y: number; zoom: number; blur: number };
  /** Colour of the air over the place, before anybody comes in. */
  air?: { colour: string; a: number };
  back?: string;
  people: Figure[];
  /** Light on the people: the colour they take from the room (multiply), how much, and the line of light around them. */
  tone: { colour: string; a: number; rim: string };
  front?: string;
  light?: string;
  film: { colour: string; mode: Blend; a: number }[];
};

const DIR = "/games/monster-stage";
const bg = (src: string, x = 0.5, y = 0.5, zoom = 1, blur = 0.45): Scene["bg"] => ({ src: `${DIR}/${src}.webp`, x, y, zoom, blur });
const WIDE = 760, SQUARE = 1000, TALL = 1180;
/** Three films: warm paper of the seventies, cold night, and candy. */
const WARM: Scene["film"] = [{ colour: "#ffb46b", mode: "soft-light", a: 0.35 }, { colour: "#3a0f3a", mode: "screen", a: 0.22 }];
const COLD: Scene["film"] = [{ colour: "#5a7bff", mode: "soft-light", a: 0.35 }, { colour: "#1a1440", mode: "screen", a: 0.3 }];
const CANDY: Scene["film"] = [{ colour: "#ff8fd0", mode: "soft-light", a: 0.32 }, { colour: "#2a0f45", mode: "screen", a: 0.22 }];
const DAY = { colour: "#fff0de", a: 0.55, rim: "rgba(255,244,214,0.9)" };
const NIGHT = { colour: "#b9b4f0", a: 0.75, rim: "rgba(150,190,255,0.85)" };
const LAMPS = { colour: "#ffdcc0", a: 0.7, rim: "rgba(255,206,140,0.95)" };
const STAGE = { colour: "#e4c9ff", a: 0.65, rim: "rgba(255,130,210,0.95)" };

/** Skin of each illustration, taken from the cheek: only for the photo where hands are drawn. */
export const SKIN = "f2c4b6f7ccbdfce3d3fedbd0f7d3c2f8d3c9fbddd0f7e7dafad4caefc9b9fae0d8ecc1aef6baaef0ac96e9b088d5926ddf9e72e9a18efad0caf9e0cff6ccc1f2d4ccf8c6c7fcd6c3f5dfdcf8d5cce99372d38d77e2896ecf958bde967edca5a6fdc9b6".match(/.{6}/g)!.map((c) => `#${c}`);

const all = (e: Expression) => () => e;
const cycle = (...list: Expression[]) => (i: number) => list[i % list.length];
const STAFF_ORDER = Object.keys(STAFF_CANDIDATES) as StaffId[];
const staffOf = (m: Memory): Who => ({ kind: "staff", id: STAFF_ORDER.find((s) => s === m.vars?.staff) ?? STAFF_ORDER[0] });
const seol: Who = { kind: "mentor" };
/** Big groups need a wide picture, a few people a square one. */
const heightFor = (n: number, few: number = SQUARE) => (n > 4 ? WIDE : few);
const hats = (people: Figure[], hat: (x: number, y: number, s: number, r: number, i: number) => string, every = 1) => people.map((f, i) => { const c = crownOf(f); return i % every ? "" : hat(c.x, c.y, c.s, c.rot + (i % 2 ? 9 : -8), i); }).join("");

/** Fase 2: the five concepts as colours of a photo (dark, middle, light, hot, pale), and the light on the people. */
export const CONCEPT_INK: Record<Concept, [string, string, string, string, string]> = {
  elegant: ["#241a4a", "#7a6ad0", "#e9e2ff", "#ffd27a", "#fff3cf"], rebel: ["#2a0a18", "#b3122a", "#ff6b5a", "#ff3b4e", "#ffd0c4"], colorful: ["#2a5fd0", "#ff6fae", "#ffe14a", "#ff4f9a", "#fff3a8"],
  retro: ["#7a1f3a", "#ff8a3a", "#ffd27a", "#e2473a", "#ffe6b8"], dreamy: ["#5a4ab8", "#a99bff", "#dff0ff", "#ff9fd6", "#f1e6ff"],
};
/** Light of the eight places of the video on a photo: what the people take from the room, and the line of light around them. */
const SET_TONE: Record<MvSet, { colour: string; rim: string; lamp: string }> = {
  ballroom: { colour: "#b9c6f0", rim: "rgba(235,242,255,1)", lamp: "#dfe9ff" }, warehouse: { colour: "#d9a0a0", rim: "rgba(255,80,80,1)", lamp: "#ff5a4a" }, laundry: { colour: "#e2c0f6", rim: "rgba(255,160,230,1)", lamp: "#ffb9ec" }, rink: { colour: "#f0c090", rim: "rgba(255,220,150,1)", lamp: "#ffe3a6" },
  clouds: { colour: "#e2e2fb", rim: "rgba(255,248,214,1)", lamp: "#fff6da" }, rooftop: { colour: "#b4b6f2", rim: "rgba(255,206,130,1)", lamp: "#ffd9a0" }, platform: { colour: "#a9ccc4", rim: "rgba(255,226,150,1)", lamp: "#ffe3a0" }, arcade: { colour: "#c4b2f2", rim: "rgba(120,235,255,1)", lamp: "#8fe9ff" },
};
const conceptOf = (m: Memory) => CONCEPTS.find((c) => c === m.vars?.concept);
const dressed = (cast: Who[], outfit: Concept | undefined) => cast.map((w): Who => (w.kind === "trainee" ? { ...w, outfit } : w));

/** Package 4: the light of the four music shows on a photo. */
const SHOW_TONE: Record<ShowId, { colour: string; rim: string; lamp: string; two: string; y: number }> = {
  votes: { colour: "#f2b8dc", rim: "rgba(255,190,225,1)", lamp: "#ffb0d6", two: "#ff6fae", y: 0.4 }, plays: { colour: "#b4b4fa", rim: "rgba(120,225,255,1)", lamp: "#8fe4ff", two: "#7a6bff", y: 0.5 },
  live: { colour: "#f0c0a0", rim: "rgba(255,200,130,1)", lamp: "#ffc48a", two: "#ff7a4a", y: 0.42 }, grand: { colour: "#d6c4fa", rim: "rgba(255,232,170,1)", lamp: "#ffe9b0", two: "#b48bff", y: 0.42 },
};
const showOf = (m: Memory) => SHOWS.find((x) => x === m.vars?.show) ?? "votes";

/** `front` may ask where everybody stands. */
type Make = (m: Memory, cast: Who[]) => Omit<Scene, "front"> & { front?: string | ((people: Figure[]) => string) };

const MAKE: Record<MemoryId, Make> = {
  /* ---------------- Fase 0 ---------------- */
  opening: () => ({
    h: SQUARE, bg: bg("bg/studio", 0.62, 0.5, 1.02, 0.35), back: P.box(150, 800, 1.1) + P.box(300, 860, 0.8, "#c98d55"),
    people: arrange([seol], all("happy"), { h: SQUARE, x: 640, y: 440, size: 0.86, rot: 2 }), tone: { colour: "#ffdfb8", a: 0.75, rim: "rgba(255,228,160,1)" },
    front: P.key(270, 520, 1.45, 24), light: P.beam(760, -30, 330, 620, 1040, "#ffe2a0", 0.5) + P.dust(3, 46, 900) + P.leak(SQUARE, "#ff9a4a"), film: WARM,
  }),
  firstThree: (_, cast) => ({
    h: SQUARE, bg: bg("rooms/rest-day", 0.5, 0.45, 1.05), back: P.lights(70, 60),
    people: arrange(cast, cycle("excited", "happy", "happy"), { h: SQUARE, y: 480 }), tone: DAY,
    front: P.heart(120, 180, 1.1, -14) + P.heart(890, 250, 0.8, 12, "#ff8fc0") + P.star(820, 130, 48),
    light: P.glow(180, 60, 560, "#fff4d0", 0.55) + P.leak(SQUARE, "#ff7a5a"), film: WARM,
  }),
  firstJob: (_, cast) => ({
    h: TALL, bg: bg("rooms/studio-night", 0.5, 0.5, 1, 0.8), back: P.paperRoll(TALL, "#ffc2dc", "#f58bbb") + P.softbox(120, 330, 1.25) + P.softbox(890, 300, 1.1, -1),
    people: arrange(cast, all("happy"), { h: TALL, y: 560, size: 1.06, rot: -2 }), tone: { colour: "#fff0f4", a: 0.5, rim: "rgba(255,255,255,1)" },
    front: P.camera(800, TALL - 120, 1.35, -10) + P.star(250, 190, 40) + P.star(320, 270, 22, "#fff"),
    light: P.glow(140, 330, 420, "#fff8e0", 0.6) + P.glow(870, 300, 380, "#fff8e0", 0.5), film: CANDY,
  }),
  firstStreet: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("rooms/street-night", 0.45, 0.7, 1.05), back: P.lights(110, 80) + P.notes(5, 5, 360, "#ffe27a"),
    people: arrange(cast, cycle("excited", "happy", "excited"), { h: heightFor(cast.length), y: 420, size: 0.92 }), tone: { colour: "#ffd2e4", a: 0.7, rim: "rgba(255,190,120,0.95)" },
    front: P.mic(cast.length === 1 ? 700 : 500, heightFor(cast.length) * 0.77, 1.05, cast.length === 1 ? 8 : 0) + P.crowd(8, heightFor(cast.length) - 110, heightFor(cast.length), ["#ffe27a", "#fff", "#ff8fc0"]),
    light: P.glow(760, 120, 460, "#ffb46b", 0.55) + P.bokeh(4, 16, 600, ["#ffd98a", "#ff8fc0"]), film: CANDY,
  }),
  firstClick: (_, cast) => ({
    h: SQUARE, bg: bg("rooms/practice", 0.42, 0.45, 1.05), back: P.glow(500, 420, 520, "#ff9ccb", 0.75),
    people: arrange(cast, cycle("excited", "happy"), { h: SQUARE, y: 520, size: 1.04 }), tone: DAY,
    front: P.heart(500, 190, 1.7, -4) + P.heart(330, 120, 0.8, -18, "#ff8fc0") + P.heart(690, 130, 0.95, 16, "#ffb3d6") + P.twinkles(6, 9, 500),
    light: P.leak(SQUARE, "#ff6fae", false), film: CANDY,
  }),
  birthday: (_, cast) => {
    const h = cast.length > 4 ? 860 : SQUARE, people = arrange(cast, cycle("excited", "happy", "happy", "excited"), { h, y: h * 0.42, size: 0.97 });
    return {
      h, bg: bg("rooms/rest-night", 0.5, 0.4, 1.05), air: { colour: "#ff7a3a", a: 0.16 }, back: P.bunting(26) + P.balloon(90, 250, 1.1, "#ff5fa2", -8) + P.balloon(190, 190, 0.85, "#5fd4ff", 6) + P.balloon(915, 240, 1.1, "#ffe27a", 8) + P.balloon(820, 180, 0.8, "#b394ff", -5),
      people, tone: LAMPS, front: (p) => hats(people.slice(-1), (x, y, s, r) => P.partyHat(x, y + 14 * s, s * 0.95, r, "#5fd4ff")) + P.cake(500, h - 118, 0.92) + P.confetti(3, 34, h * 0.8, undefined, p),
      light: P.cakeGlow(500, h - 130, 0.95), film: WARM,
    };
  },
  lateNight: (_, cast) => ({
    h: TALL, bg: bg("rooms/practice-night", 0.55, 0.5, 1.02, 0.4), air: { colour: "#0d1a5e", a: 0.5 }, back: P.clock(210, 250, 1.05) + P.beam(620, -20, 520, 780, 1200, "#bcd0ff", 0.55),
    people: arrange(cast.length ? cast : [seol], all("happy"), { h: TALL, x: 540, y: 600, size: 0.98, rot: -3 }), tone: { colour: "#a9b8ff", a: 0.75, rim: "rgba(190,215,255,1)" },
    front: P.bottle(190, TALL - 160, 1.2, -8) + P.notes(9, 4, 480, "#cfe0ff"), light: P.dust(8, 40, 1000, "#dfe8ff") + P.glow(620, -20, 520, "#bcd0ff", 0.6), film: COLD,
  }),
  vanta: (m, cast) => (m.vars?.choice === "left" ? {
    // She goes away: small, in the rain, and the place where she stood is empty.
    h: SQUARE, bg: bg("bg/street", 0.72, 0.55, 1.05, 0.25), air: { colour: "#16245a", a: 0.35 }, back: P.glow(860, 420, 300, "#cfe0ff", 0.4),
    people: arrange(cast, all("sad"), { h: SQUARE, x: 330, y: 520, size: 0.7, rot: 3 }), tone: { colour: "#a8b4d8", a: 0.85, rim: "rgba(190,210,255,0.8)" },
    front: P.suitcase(620, 800, 1.35) + P.rain(4, 90, 1000), light: P.leak(SQUARE, "#5a7bff", false, 0.4), film: [{ colour: "#8a92b8", mode: "soft-light", a: 0.6 }, { colour: "#1c2348", mode: "screen", a: 0.35 }],
  } : {
    h: SQUARE, bg: bg("bg/agency", 0.35, 0.45, 1.05), back: P.glow(300, 260, 560, "#ffd08a", 0.7),
    people: arrange(cast, all("happy"), { h: SQUARE, y: 500, rot: -2 }), tone: { colour: "#ffd9bd", a: 0.7, rim: "rgba(255,214,140,1)" },
    front: P.papers(5, 16, 980) + P.card(200, 850, 1.05, -14) + P.heart(820, 220, 1.35, 12), light: P.beam(160, -40, 520, 700, 1000, "#ffd69a", 0.55) + P.leak(SQUARE, "#ff8a4a"), film: WARM,
  }),
  cafeOpen: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("rooms/cafe", 0.55, 0.35, 1.05), back: P.lights(40, 70),
    people: arrange(cast, cycle("excited", "happy", "happy", "excited"), { h: heightFor(cast.length), y: heightFor(cast.length) * 0.46, size: 0.95 }), tone: DAY,
    front: P.table(heightFor(cast.length) - 150, heightFor(cast.length)) + P.shortcake(500, heightFor(cast.length) - 170, 1.15) + P.mug(230, heightFor(cast.length) - 160, 0.95, "#8fe3d2") + P.mug(770, heightFor(cast.length) - 160, 0.95, "#ffe27a") + P.shortcake(930, heightFor(cast.length) - 150, 0.85) + P.shortcake(70, heightFor(cast.length) - 150, 0.85),
    light: P.glow(780, 40, 520, "#ffdf9a", 0.6), film: WARM,
  }),
  streetTop: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("rooms/street-night", 0.55, 0.62, 1.2), air: { colour: "#5a0f7a", a: 0.3 }, back: P.beam(120, -30, 430, 420, 980, "#ff5fa2", 0.75) + P.beam(880, -30, 560, 420, 980, "#5fd4ff", 0.7) + P.star(500, 130, 105) + P.star(330, 90, 50, "#ff8fc0") + P.star(680, 96, 50, "#8fe3ff"),
    people: arrange(cast, all("excited"), { h: heightFor(cast.length), y: 470, size: 0.95 }), tone: STAGE,
    front: (p) => P.confetti(12, 44, 720, undefined, p) + P.crowd(3, heightFor(cast.length) - 120, heightFor(cast.length), ["#ff5fa2", "#5fd4ff", "#ffe27a"]), light: P.bokeh(7, 18, 760, ["#ff8fc0", "#8fe3ff"]) + P.glow(500, 420, 520, "#ff9ccb", 0.35), film: CANDY,
  }),
  fullHouse: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("rooms/street", 0.5, 0.72, 1.0, 0.3), air: { colour: "#ffb48a", a: 0.2 }, back: P.bunting(20),
    people: arrange(cast, cycle("excited", "happy", "happy", "normal", "excited"), { h: heightFor(cast.length), y: heightFor(cast.length) * 0.52 }), tone: { colour: "#ffe0d0", a: 0.6, rim: "rgba(255,214,160,0.95)" },
    front: (p) => P.confetti(21, 18, 330, undefined, p), light: P.glow(120, 80, 520, "#ffd9a0", 0.6) + P.leak(heightFor(cast.length), "#ff7a4a"), film: WARM,
  }),
  christmas: (_, cast) => {
    const h = cast.length > 4 ? 860 : SQUARE, people = arrange(cast, cycle("happy", "excited", "happy", "happy"), { h, x: cast.length > 4 ? 500 : 440, y: h * 0.5, size: 0.95 });
    return {
      h, bg: bg("rooms/rest-night", 0.7, 0.35, 1.12), back: P.lights(30, 60, ["#ff6b6b", "#7ee787", "#ffe27a"]) + P.tree(870, h - 480, 1.25) + P.gift(110, h - 90, 0.95, "#5fd4ff", "#ff5fa2"),
      people, tone: LAMPS, front: hats(people, (x, y, s, r, i) => (i % 2 ? P.antlers(x, y + 10 * s, s * 0.92, r / 2) : P.santaHat(x - 6, y + 8 * s, s * 0.98, r / 2))) + P.snow(6, 40, h, 8),
      light: P.glow(860, 260, 460, "#ffd98a", 0.65) + P.bokeh(3, 14, h, ["#ff8b8b", "#a8f0c0", "#ffe9a0"]), film: WARM,
    };
  },
  showcase: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("bg/showcase", 0.74, 0.35, 1.1), back: P.beam(200, -30, 420, 460, 1000, "#b394ff", 0.7) + P.beam(820, -30, 600, 460, 1000, "#ff5fa2", 0.7),
    people: arrange(cast, cycle("happy", "excited", "happy"), { h: heightFor(cast.length), y: 450, size: 0.95 }), tone: STAGE,
    front: P.crowd(5, heightFor(cast.length) - 110, heightFor(cast.length), ["#ff8fc0", "#b394ff", "#fff"]) + P.twinkles(4, 12, 500), light: P.glow(500, -40, 620, "#ffd0f0", 0.6), film: CANDY,
  }),
  showcaseTop: (_, cast) => ({
    h: heightFor(cast.length, TALL), bg: bg("bg/showcase", 0.8, 0.2, 1.3), air: { colour: "#ffb03a", a: 0.16 }, back: P.beam(500, -40, 500, 900, 1150, "#fff0b8", 0.8) + P.beam(60, -30, 330, 340, 1100, "#ff5fa2", 0.7) + P.beam(940, -30, 680, 340, 1100, "#5fd4ff", 0.7),
    people: arrange(cast, all("excited"), { h: heightFor(cast.length, TALL), y: heightFor(cast.length, TALL) * 0.46 }), tone: { colour: "#ffe3c0", a: 0.6, rim: "rgba(255,220,130,1)" },
    front: (p) => P.trophy(cast.length > 1 ? 260 : 210, heightFor(cast.length, TALL) - 170, 1.35, -8) + P.bouquet(790, heightFor(cast.length, TALL) - 240, 1.15, 12) + P.confetti(31, 60, heightFor(cast.length, TALL) * 0.8, ["#ffd45e", "#fff6cf", "#ffb648", "#ff8fc0"], p),
    light: P.glow(500, 60, 640, "#ffe9a8", 0.6), film: WARM,
  }),
  newsDay: (_, cast) => ({
    // They look at the television, we look at them: what is on stays a secret.
    h: heightFor(cast.length), bg: bg("rooms/rest-night", 0.4, 0.4, 1.1, 0.7), air: { colour: "#0a1244", a: 0.62 },
    people: arrange(cast, cycle("excited", "normal", "excited", "normal"), { h: heightFor(cast.length), y: heightFor(cast.length) * 0.44, size: 0.97 }), tone: { colour: "#a9c8ff", a: 0.85, rim: "rgba(120,190,255,0.9)" },
    front: P.tvBack(heightFor(cast.length)) + P.popcorn(120, heightFor(cast.length) - 90, 1), light: P.glow(500, heightFor(cast.length) - 90, 720, "#8fc8ff", 0.75, 460), film: COLD,
  }),

  /* ---------------- Fase 1 ---------------- */
  newYear: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("bg/city", 0.8, 0.42, 1.0, 0.2), air: { colour: "#1a0f5a", a: 0.5 }, back: P.firework(210, 170, 135, "#ff5fa2") + P.firework(560, 110, 110, "#ffe27a") + P.firework(850, 200, 145, "#5fd4ff"),
    people: arrange(cast, cycle("excited", "happy", "excited"), { h: heightFor(cast.length), y: heightFor(cast.length) * 0.56, size: 0.92 }), tone: NIGHT,
    front: P.sparkler(130, heightFor(cast.length) - 230, 1.05, -10) + P.sparkler(885, heightFor(cast.length) - 240, 1.05, 12) + P.snow(9, 26, heightFor(cast.length), 5), light: P.glow(130, heightFor(cast.length) - 230, 260, "#ffd98a", 0.8) + P.glow(885, heightFor(cast.length) - 240, 260, "#ffd98a", 0.8), film: COLD,
  }),
  firstEval: (_, cast) => {
    const h = heightFor(cast.length), people = arrange(cast, cycle("normal", "sad", "happy", "normal", "tired"), { h, y: h * 0.46 });
    return {
      h, bg: bg("bg/hall", 0.42, 0.42, 1.05), back: P.beam(300, -30, 460, 720, 900, "#fff0c4", 0.55), people, tone: { colour: "#d6e4f0", a: 0.7, rim: "rgba(255,240,196,0.9)" },
      front: people.filter((f) => f.y > h * 0.4).map((f, i) => P.tag(f.x + f.half * 0.55, Math.min(h - 60, f.y + f.half * 2.15), 0.95, i, f.rot)).join("") + P.clipboard(890, h - 110, 1.0, 12), light: P.leak(h, "#5fb8d8", false, 0.35), film: COLD,
    };
  },
  traineeOfMonth: (_, cast) => ({
    h: TALL, bg: bg("rooms/lobby", 0.3, 0.3, 1.3, 0.9), air: { colour: "#ff9ccb", a: 0.55 }, back: P.glow(500, 480, 620, "#fff0c0", 0.95) + P.twinkles(2, 16, 760, "#fff", 28),
    people: arrange(cast, all("excited"), { h: TALL - 70, y: 560, size: 1.02 }), tone: DAY, front: P.goldFrame(TALL) + P.rosette(800, TALL - 220, 1.25), light: P.beam(500, -40, 500, 900, 700, "#fff6d8", 0.4), film: WARM,
  }),
  evalTop: (_, cast) => ({
    h: TALL, bg: bg("bg/hall", 0.32, 0.4, 1.1), air: { colour: "#2a0f5e", a: 0.35 }, back: P.beam(500, -40, 500, 820, 1200, "#fff0b8", 0.85),
    people: arrange(cast, all("excited"), { h: TALL, x: 460, y: 560, rot: -3 }), tone: { colour: "#ffe9cc", a: 0.55, rim: "rgba(255,226,140,1)" },
    front: (p) => P.trophy(790, TALL - 260, 1.75, 9) + P.confetti(41, 46, 900, ["#ffd45e", "#fff6cf", "#ff8fc0", "#b394ff"], p) + P.star(150, 180, 62) + P.star(240, 290, 30, "#fff"), light: P.glow(500, 0, 560, "#ffe9a8", 0.6), film: WARM,
  }),
  firstStaff: (m, cast) => ({
    h: SQUARE, bg: bg("rooms/office", 0.42, 0.5, 1.05), people: arrange([staffOf(m), cast[0] ?? seol, ...cast.slice(1, 3)], cycle("normal", "happy", "excited"), { h: SQUARE, y: 480, size: 0.98 }), tone: DAY,
    front: P.badge(180, 800, 1.05, "#ff5fa2", -8) + P.mug(850, 890, 1.05, "#b394ff") + P.star(110, 150, 44) + P.heart(890, 170, 0.8, 12), light: P.glow(900, 120, 560, "#fff0c4", 0.6), film: WARM,
  }),
  staffStayed: (m, cast) => ({
    h: SQUARE, bg: bg("rooms/office-night", 0.4, 0.5, 1.05), air: { colour: "#ff9a5a", a: 0.12 }, back: P.glow(400, 420, 460, "#ffcf8a", 0.75),
    people: arrange([staffOf(m), seol, ...cast.slice(0, 2)], cycle("normal", "happy", "happy"), { h: SQUARE, y: 480 }), tone: LAMPS,
    front: P.card(250, 860, 1.35, -10) + P.papers(7, 8, 420) + P.heart(820, 180, 1.25, 10) + P.heart(700, 110, 0.7, -12, "#ffb3d6"), light: P.leak(SQUARE, "#ff9a4a"), film: WARM,
  }),
  studioOpen: (_, cast) => {
    const h = heightFor(cast.length), people = arrange(cast, cycle("happy", "excited", "happy"), { h, y: h * 0.48 });
    return {
      h, bg: bg("rooms/studio", 0.45, 0.4, 1.05), back: P.notes(12, 8, 420, "#ff8fc0"), people, tone: { colour: "#cdb6ff", a: 0.75, rim: "rgba(255,110,190,1)" },
      front: hats(people.slice(-1), (x, y, s, r) => P.headphones(x, y + 6 * s, s * 0.98, r / 3, "#ff5fa2")) + P.ribbonCut(h - 120), light: P.glow(120, 240, 420, "#ff5fd0", 0.5) + P.glow(880, 240, 420, "#5f8bff", 0.55), film: CANDY,
    };
  },
  dormOpen: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("rooms/dorm", 0.4, 0.4, 1.05), back: P.lights(24, 60),
    people: arrange(cast, cycle("excited", "happy", "excited", "happy", "tired"), { h: heightFor(cast.length), y: heightFor(cast.length) * 0.5 }), tone: LAMPS,
    front: P.pillow(130, 190, 0.92, -24, "#bfe6ff") + P.pillow(880, 150, 0.82, 22, "#ffe3a0") + P.pillow(500, heightFor(cast.length) - 36, 1.35, 3, "#ffd0e6") + P.feathers(4, 16, heightFor(cast.length) * 0.75), light: P.glow(500, 60, 560, "#ffdf9a", 0.5), film: WARM,
  }),
  practiceOpen: (m, cast) => {
    const room = ["practice", "vocal", "rap"].includes(String(m.vars?.room)) ? String(m.vars?.room) : "practice", h = heightFor(cast.length);
    return {
      h, bg: bg(`rooms/${room}`, 0.45, 0.4, 1.05), back: P.balloon(110, 230, 1.05, "#ff5fa2", -6) + P.balloon(210, 180, 0.8, "#ffe27a", 8) + P.balloon(890, 230, 1.05, "#5fd4ff", 6) + P.balloon(790, 180, 0.8, "#b394ff", -8),
      people: arrange(cast, cycle("happy", "excited", "happy", "excited"), { h, y: h * 0.46 }), tone: DAY, front: (p) => P.ribbonCut(h - 120, "#ffc83d") + P.confetti(17, 24, h * 0.6, undefined, p), light: P.glow(500, 0, 620, "#fff6d8", 0.55), film: CANDY,
    };
  },
  harmonyHigh: (_, cast) => ({
    h: heightFor(cast.length), bg: bg("rooms/practice-night", 0.45, 0.45, 1.05), air: { colour: "#3a0f7a", a: 0.55 }, back: P.threads(heightFor(cast.length) * 0.2) + P.glow(500, heightFor(cast.length) * 0.2, 520, "#ff9ccb", 0.6),
    people: arrange(cast, cycle("excited", "happy", "excited", "happy", "excited"), { h: heightFor(cast.length), y: heightFor(cast.length) * 0.54, size: 0.97 }), tone: STAGE,
    front: P.threads(heightFor(cast.length) - 70), light: P.glow(500, heightFor(cast.length) - 40, 620, "#ff8fd0", 0.5, 260) + P.twinkles(14, 18, heightFor(cast.length)), film: CANDY,
  }),
  fans3000: (_, cast) => ({
    h: 900, bg: bg("bg/showcase", 0.25, 0.4, 1.15), air: { colour: "#ff5fa2", a: 0.28 }, back: P.foil3000(500, 150, 1.02),
    people: arrange(cast, cycle("excited", "happy", "excited", "excited"), { h: 900, y: 510, size: 0.97 }), tone: STAGE,
    front: (p) => P.heart(70, 330, 1.1, -14) + P.heart(935, 350, 1.2, 14, "#ff8fc0") + P.heart(120, 520, 0.6, 10, "#ffb3d6") + P.heart(890, 540, 0.6, -10) + P.confetti(25, 26, 800, undefined, p) + P.crowd(11, 810, 900, ["#ff5fa2", "#fff", "#ff8fc0"]), light: P.glow(500, 140, 560, "#ffd0f0", 0.5), film: CANDY,
  }),
  /* ---------------- The road to the debut ---------------- */
  firstVideo: (_, cast) => ({
    // Alone in the dark with her own video: she hides, and sees everything.
    h: TALL, bg: bg("rooms/dorm-night", 0.4, 0.45, 1.1, 0.7), air: { colour: "#1a0f66", a: 0.5 }, back: P.lights(60, 60, ["#ff8fc0", "#8fe3ff", "#ffe27a"]) + P.glow(500, 620, 560, "#8fc8ff", 0.6),
    people: arrange(cast, all("excited"), { h: TALL, y: 560, size: 1.08, rot: -2 }), tone: { colour: "#b4ccff", a: 0.7, rim: "rgba(150,210,255,1)" },
    front: (p) => { const f = p[0], skin = f?.who.kind === "trainee" ? SKIN[f.who.face] : undefined; return f ? P.peek(f.x - f.half * 0.74, f.y + f.half * 0.66, 1.2, 1, undefined, skin) + P.peek(f.x + f.half * 0.74, f.y + f.half * 0.7, 1.2, -1, undefined, skin) + P.laptop(TALL) + P.bubbles([[150, 300, 1.15, "#ff2e88"], [848, 250, 1.1, "#8a6bff"], [890, 470, 0.82, "#ffb32e"], [112, 520, 0.7, "#5fb8ff"]]) + P.heart(300, 190, 0.8, -14) + P.heart(720, 130, 0.65, 16, "#ff8fc0") : ""; },
    light: P.glow(500, TALL - 230, 620, "#a9dcff", 0.8, 420) + P.dust(12, 30, 900, "#dfe8ff"), film: COLD,
  }),
  allVideos: (_, cast) => {
    const h = 860, people = arrange(cast, cycle("excited", "happy", "excited", "happy", "excited", "happy", "excited"), { h, y: 400 });
    return {
      h, bg: bg("rooms/lobby-night", 0.45, 0.4, 1.1, 0.7), air: { colour: "#3a0f7a", a: 0.45 }, back: P.beam(500, -40, 500, 1100, 900, "#ffe9ff", 0.55) + P.beam(40, -30, 300, 380, 860, "#ff5fa2", 0.65) + P.beam(960, -30, 700, 380, 860, "#5fd4ff", 0.65) + P.bunting(16) + P.clapper(130, 236, 0.9, -10) + P.star(890, 210, 64) + P.star(800, 150, 28, "#fff"),
      people, tone: STAGE, front: (p) => P.filmStrip(h - 206, 44) + P.confetti(52, 48, h * 0.7, undefined, p),
      light: P.glow(500, -20, 620, "#ffd0f0", 0.55) + P.bokeh(9, 14, 520, ["#ff8fc0", "#8fe3ff", "#ffe27a"]), film: CANDY,
    };
  },
  recording: (_, cast) => {
    const h = SQUARE, people = arrange(cast, cycle("normal", "happy", "excited"), { h, x: cast.length === 1 ? 430 : 500, y: 520, size: 0.98 });
    return {
      h, bg: bg("rooms/vocal-night", 0.5, 0.4, 1.08, 0.6), air: { colour: "#5a0a2e", a: 0.42 }, back: P.redLight(500, 132, 0.98) + P.wave(330, 78, ["#ff5fa2", "#ffb3d6", "#8fe3ff", "#b394ff"]),
      people, tone: { colour: "#ffb6bf", a: 0.7, rim: "rgba(255,90,120,1)" },
      front: hats(people, (x, y, s, r, i) => P.headphones(x, y + 6 * s, s * 0.98, r / 3, ["#ff5fa2", "#5fd4ff", "#ffe27a"][i % 3])) + P.studioMic(cast.length === 1 ? 800 : cast.length === 2 ? 505 : 270, 800, 0.92) + P.papers(13, 5, 260),
      light: P.glow(500, 120, 520, "#ff4a63", 0.5) + P.glow(60, 860, 420, "#5f8bff", 0.5) + P.twinkles(8, 9, 520, "#ffd9df"), film: [{ colour: "#ff6f8a", mode: "soft-light", a: 0.35 }, { colour: "#2a0730", mode: "screen", a: 0.24 }],
    };
  },
  songOut: (m, cast) => {
    // The street plays it. The colour of the record is the one of the genre.
    const h = heightFor(cast.length, SQUARE) === WIDE ? 860 : SQUARE, c = { ballad: "#7fa8ff", dance: "#ff5fa2", hiphop: "#ffb32e" }[String(m.vars?.song)] ?? "#ff5fa2";
    return {
      h, bg: bg("rooms/street-night", 0.5, 0.6, 1.08, 0.5), air: { colour: "#2a0f6a", a: 0.3 }, back: P.glow(500, 260, 620, c, 0.6) + P.lights(28, 66) + P.vinyl(500, 160, 1.12, 14, c) + P.notes(17, 5, 260, "#ffe27a") + P.notes(4, 4, 300, "#fff"),
      people: arrange(cast, cycle("excited", "happy", "excited", "happy"), { h, y: h * 0.53, size: 0.95 }), tone: { colour: "#ffd0ea", a: 0.65, rim: "rgba(255,190,130,1)" },
      front: (p) => P.speaker(96, h - 96, 0.8, -5, c) + P.speaker(904, h - 96, 0.8, 5, "#8fe3d2", -1) + P.confetti(61, 26, h * 0.7, undefined, p),
      light: P.glow(120, h - 180, 340, c, 0.5) + P.glow(880, h - 180, 340, "#8fe3d2", 0.45) + P.bokeh(14, 16, h * 0.7, ["#ffd98a", "#ff8fc0", "#8fe3ff"]), film: CANDY,
    };
  },
  fandom: (m, cast) => {
    // A whole street in one colour (the one of the club, when the memory knows it).
    const h = 900, [mid, light, pale] = FAN_TONES[(FAN_COLORS as readonly unknown[]).includes(m.vars?.color) ? (m.vars!.color as FanColor) : "rose"];
    return {
      h, bg: bg("rooms/street-night", 0.42, 0.55, 1.05, 0.5), air: { colour: "#2a0f6a", a: 0.35 }, back: P.glow(500, 300, 640, mid, 0.55) + P.fanBanner(86, mid, pale) + P.crowd(21, 420, 900, [light, mid, "#fff"], "#2a1244"),
      people: arrange(cast, cycle("happy", "excited", "happy", "excited", "happy"), { h, y: 480, size: 0.94 }), tone: { colour: "#ecd0ff", a: 0.6, rim: "rgba(255,220,240,1)" },
      front: (p) => P.crowd(8, h - 66, h, [light, mid, "#fff"]) + P.confetti(71, 30, 640, [mid, light, "#fff", "#ffe27a"], p) + P.heart(66, 372, 0.95, -14, mid) + P.heart(938, 384, 1.05, 14, mid),
      light: P.glow(500, h - 60, 760, light, 0.6, 320) + P.bokeh(23, 18, 640, [light, mid, "#fff"]), film: CANDY,
    };
  },
  /* ---------------- Fase 1, package P5: the story ---------------- */
  blossoms: (_, cast) => {
    // A petal on the nose of the first one, as the caption says.
    const h = 880;
    return {
      h, bg: bg("bg/river", 0.44, 0.4, 1.04, 0.5), back: P.glow(420, 120, 620, "#fff3dc", 0.7) + P.branch(-30, 40, 0.95) + P.branch(1030, 30, 1.02, -1), people: arrange(cast, cycle("happy", "excited", "happy", "excited", "happy"), { h, y: h * 0.5, size: 0.93 }),
      tone: { colour: "#fff0ea", a: 0.55, rim: "rgba(255,238,220,1)" },
      front: (p) => P.picnic(h - 128, h) + P.kimbap(310, h - 78, 0.92, -4) + P.mug(720, h - 78, 0.95, "#ff8fc0") + P.mug(850, h - 60, 0.95, "#8fd3ff") + P.petals(41, 46, h, p) + p.filter((f) => f.who === cast[0]).map((f) => P.petal(f.x + f.half * 0.08, f.y + f.half * 0.3, f.half / 110, 24, "#ff9cc4")).join("") + P.petal(180, h - 40, 1.4, 60) + P.petal(610, h - 34, 1.3, -30),
      light: P.beam(330, -60, 560, 520, h + 60, "#fff6d8", 0.4) + P.leak(h, "#ff9ccb"), film: CANDY,
    };
  },
  fair: (_, cast) => ({
    h: SQUARE, bg: bg("bg/fair", 0.5, 0.42, 1.12, 0.45), air: { colour: "#3a2a7a", a: 0.18 }, back: P.glow(500, 210, 560, "#ffc46b", 0.6) + P.lights(54, 74, ["#ffe27a", "#ffb86b", "#fff3c0"]) + P.umbrella(110, 330, 0.72, "#ff8fc0", -10) + P.umbrella(900, 320, 0.78, "#7ad0ff", 9),
    people: arrange(cast, cycle("excited", "happy", "excited", "happy"), { h: SQUARE, y: 470, size: 0.98 }), tone: { colour: "#ffd9c4", a: 0.65, rim: "rgba(255,206,130,1)" },
    front: P.melon(500, SQUARE - 122, 1.02, -5) + P.umbrella(60, SQUARE - 60, 0.9, "#ffe27a", -12) + P.umbrella(948, SQUARE - 50, 0.95, "#b394ff", 12) + P.star(290, SQUARE - 190, 30) + P.star(716, SQUARE - 176, 36),
    light: P.rain(37, 90, SQUARE) + P.glow(500, SQUARE - 60, 560, "#ffb35f", 0.4, 220) + P.bokeh(17, 16, 460, ["#ffd98a", "#ff9f6b", "#ffe9b0"]), film: WARM,
  }),
  radio: (_, cast) => {
    // Han Seol sings beside whoever held the harmony; one more fits at the table.
    const people = arrange([...cast.slice(0, 1), seol, ...cast.slice(1, 2)], cycle("happy", "happy", "excited"), { h: SQUARE, y: 470, size: 1 });
    return {
      h: SQUARE, bg: bg("bg/radio", 0.5, 0.42, 1.06, 0.55), air: { colour: "#ff9a5c", a: 0.16 }, back: P.wave(300, 60, ["#ffb86b", "#ff7aa8", "#ffe27a"], 9),
      people, tone: { colour: "#ffd2b0", a: 0.7, rim: "rgba(255,150,110,1)" },
      front: hats(people, (x, y, s, r, i) => P.headphones(x, y + 6 * s, s * 0.98, r / 3, ["#ff8a5c", "#fff3d6", "#8fd3ff"][i % 3])) + P.table(SQUARE - 128, SQUARE, "#c98a55", "#8a5630") + P.studioMic(170, SQUARE - 290, 0.8) + P.studioMic(836, SQUARE - 280, 0.8) + P.cassette(500, SQUARE - 122, 0.92, -6) + P.notes(23, 7, 330, "#ffe27a"),
      light: P.glow(150, 160, 430, "#ff5a4a", 0.45) + P.glow(560, 900, 520, "#ffcf8a", 0.4, 260) + P.leak(SQUARE, "#ff8a3a"), film: WARM,
    };
  },
  finalNight: (_, cast) => {
    // One second after the last note: one light, the rings of the sound, and the table of the panel at the bottom.
    const h = 860;
    return {
      h, bg: bg("bg/hall", 0.46, 0.36, 1.06, 0.6), air: { colour: "#140a4a", a: 0.46 }, back: P.beam(500, -60, 500, 980, h + 60, "#fff0c4", 0.75) + P.beam(130, -40, 260, 420, 760, "#ff9ccb", 0.42) + P.beam(870, -40, 740, 420, 760, "#8fc3ff", 0.42) + P.echoes(500, 210, "#ffe9b0"),
      people: arrange(cast, cycle("normal", "happy", "tired", "happy", "normal", "tired", "happy"), { h, y: h * 0.45, size: 0.95 }), tone: { colour: "#cdbdf5", a: 0.72, rim: "rgba(255,236,180,1)" },
      front: P.table(h - 104, h, "#6b4a8a", "#3a2458") + P.clipboard(190, h - 70, 0.72, -14) + P.clipboard(420, h - 56, 0.72, 8) + P.bottle(620, h - 118, 0.72) + P.mug(760, h - 88, 0.9, "#ffe27a") + P.clipboard(892, h - 60, 0.72, 12),
      light: P.dust(19, 60, 620) + P.glow(500, 40, 460, "#fff3cf", 0.6) + P.twinkles(27, 10, 420, "#fff6d8"), film: [{ colour: "#a58bff", mode: "soft-light", a: 0.34 }, { colour: "#1a0f3a", mode: "screen", a: 0.22 }],
    };
  },
  ourSeven: (_, cast) => {
    const h = 900;
    return {
      h, bg: bg("bg/agency", 0.5, 0.4, 1.06, 0.6), air: { colour: "#ff9a7a", a: 0.2 }, back: P.glow(500, 180, 640, "#ffe6b0", 0.7) + P.nameBoard(500, 168, 1.06) + P.bunting(-14),
      people: arrange(cast, cycle("excited", "happy", "excited", "happy", "excited", "happy", "excited"), { h, y: h * 0.67, size: 0.88 }), tone: LAMPS,
      front: (p) => P.confetti(83, 44, h, undefined, p) + P.marker(196, h - 84, 0.95, -16) + P.heart(880, h - 110, 1.25, 14) + P.star(790, h - 60, 34) + P.star(60, h - 190, 28, "#fff"),
      light: P.beam(90, -40, 520, 520, h, "#ffd9a0", 0.35) + P.leak(h, "#ff8a5a", false, 0.45) + P.twinkles(31, 14, h * 0.6), film: WARM,
    };
  },
  /* ---------------- Fase 2 ---------------- */
  concept: (m, cast) => {
    // The white wall is not white any more: the first piece has its light, and they already wear it.
    const h = 960, concept = conceptOf(m) ?? "dreamy", ink = CONCEPT_INK[concept];
    return {
      h, bg: bg("bg/debut-room", 0.5, 0.3, 1.12, 0.35), air: { colour: ink[1], a: 0.26 }, back: P.wallPiece(500, 232, 0.86, ink) + P.twinkles(43, 9, 330, ink[4]),
      people: arrange(dressed(cast, concept), cycle("excited", "happy", "excited", "happy", "happy", "excited", "happy"), { h, y: h * 0.7, size: 0.84 }), tone: { colour: ink[4], a: 0.5, rim: "rgba(255,246,206,1)" },
      front: P.star(92, h - 90, 44, ink[3]) + P.star(906, h - 170, 30, "#fff") + P.marker(850, h - 66, 0.9, 18),
      light: P.beam(500, -30, 500, 760, h, ink[4], 0.4) + P.leak(h, ink[3], false, 0.4) + P.dust(29, 34, h * 0.7), film: CANDY,
    };
  },
  firstRehearsal: (m, cast) => {
    // From the last row: seven lights on the stage, and nobody between us and them.
    const h = 880, concept = conceptOf(m), ink = CONCEPT_INK[concept ?? "dreamy"];
    return {
      h, bg: bg("bg/showcase", 0.5, 0.4, 1.08, 0.7), air: { colour: "#1c0c4a", a: 0.42 }, back: P.beam(500, -60, 500, 900, h, "#fff0c4", 0.7) + P.beam(110, -40, 300, 420, h, ink[3], 0.42) + P.beam(890, -40, 700, 420, h, ink[1], 0.5) + P.glow(500, h * 0.62, 620, ink[4], 0.4, 220),
      people: arrange(dressed(cast, concept), cycle("happy", "tired", "excited", "happy", "normal", "happy", "tired"), { h, y: h * 0.4, size: 0.86 }), tone: { colour: "#d9c9ff", a: 0.6, rim: "rgba(255,240,190,1)" },
      front: P.seats(h), light: P.dust(37, 60, h * 0.7) + P.glow(500, 20, 480, "#fff3cf", 0.55) + P.twinkles(47, 9, h * 0.35, "#fff6d8"), film: [{ colour: "#a58bff", mode: "soft-light", a: 0.3 }, { colour: "#1a0f3a", mode: "screen", a: 0.2 }],
    };
  },
  mvSet: (m, cast) => {
    // Still under the lights of the set: the clapperboard was going to be returned right after this photo.
    const h = 960, concept = conceptOf(m), set = SETS.find((x) => x === m.vars?.set) ?? "rink", t = SET_TONE[set];
    return {
      h, bg: bg(`mv/${set}`, 0.5, 0.42, 1.04, 0.35), back: P.glow(500, h * 0.42, 620, t.lamp, 0.45, 420) + P.softbox(64, 236, 0.92) + P.softbox(936, 250, 0.92, -1),
      people: arrange(dressed(cast, concept), cycle("excited", "happy", "excited", "happy", "excited", "happy", "excited"), { h, y: h * 0.56, size: 0.84 }), tone: { colour: t.colour, a: 0.6, rim: t.rim },
      front: P.clapper(176, h - 58, 0.86, -9) + P.marker(802, h - 70, 0.84, 14) + P.star(920, h - 176, 34, "#fff"),
      light: P.beam(70, 150, 420, 560, h, t.lamp, 0.2) + P.beam(930, 160, 580, 560, h, t.lamp, 0.2) + P.leak(h, t.lamp, false, 0.4) + P.dust(53, 44, h * 0.75), film: CANDY,
    };
  },
  countdown: (m, cast) => {
    // The snowy crossing: the seven of the screen, and the seven who came to see themselves.
    const h = 960, concept = conceptOf(m) ?? "dreamy", ink = CONCEPT_INK[concept], on = (k: number, v: number) => { const l = 319 - 2 + v * 326, r = 125 + 2 + v * 450; return [188 + k * 622, l + (r - l) * k] as const; }, pt = (k: number, v: number) => on(k, v).map((n) => n.toFixed(1)).join(" ");
    // One of the seven in shadow: round head, thin neck, shoulders. The gaps at the necks are what make them people.
    const shade = (k: number, s: number) => { const z = 0.036 * s, y = 0.36 - (s - 1) * 0.42, top = y - 0.075 * s, chin = y + 0.075 * s; return `<path fill="${ink[0]}" d="M${pt(k - 0.064, 1)}L${pt(k - 0.064, chin + 0.16)}C${pt(k - 0.06, chin + 0.07)} ${pt(k - 0.016, chin + 0.07)} ${pt(k - 0.014, chin - 0.01)}C${pt(k - z * 1.35, chin - 0.03)} ${pt(k - z * 1.3, top)} ${pt(k, top)}C${pt(k + z * 1.3, top)} ${pt(k + z * 1.35, chin - 0.03)} ${pt(k + 0.014, chin - 0.01)}C${pt(k + 0.016, chin + 0.07)} ${pt(k + 0.06, chin + 0.07)} ${pt(k + 0.064, chin + 0.16)}L${pt(k + 0.064, 1)}Z"/>`; };
    const screen = `M${pt(0, 0)}L${pt(1, 0)}L${pt(1, 1)}L${pt(0, 1)}Z`;
    return {
      h, bg: bg("mv/billboard", 0.513, 0.5, 1, 0.12),
      back: P.glow(500, 380, 620, ink[4], 0.6, 420) + `<defs><linearGradient id="cdw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${ink[1]}"/><stop offset="0.75" stop-color="${ink[2]}"/><stop offset="1" stop-color="${ink[4]}"/></linearGradient><clipPath id="cdc"><path d="${screen}"/></clipPath></defs><g clip-path="url(#cdc)"><path d="${screen}" fill="url(#cdw)"/>${P.glow(520, 420, 330, ink[4], 0.95, 230)}${[[0.13, 1], [0.255, 1.12], [0.745, 1.12], [0.87, 1], [0.375, 1.22], [0.625, 1.22], [0.5, 1.36]].map(([k, s]) => shade(k, s)).join("")}</g><path d="${screen}" fill="none" stroke="#fff" stroke-width="7" opacity="0.85"/>`,
      people: arrange(dressed(cast, undefined), cycle("excited", "happy", "excited", "happy", "excited", "happy", "excited"), { h, y: h * 0.8, size: 0.78 }), tone: { colour: "#c3b0f4", a: 0.6, rim: "rgba(255,190,240,1)" },
      front: `<g transform="translate(806 ${h - 128}) rotate(9)"><rect x="-74" y="-128" width="148" height="270" rx="24" fill="#2a1a4a" stroke="${P.INK}" stroke-width="9"/><rect x="-60" y="-110" width="120" height="226" rx="10" fill="${ink[1]}"/><path d="M-60 40H60V106Q60 116 50 116H-50Q-60 116 -60 106Z" fill="${ink[0]}"/><circle cx="-26" cy="22" r="20" fill="${ink[0]}"/><circle cx="26" cy="22" r="20" fill="${ink[0]}"/><circle cy="8" r="24" fill="${ink[4]}"/><path d="M-34 -96h68" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cy="90" r="13" fill="#fff" stroke="${P.INK}" stroke-width="4"/></g>`,
      light: P.snow(61, 90, h, 9) + P.leak(h, "#ff6fd0", false, 0.4) + P.twinkles(23, 8, 300, "#fff6d8"), film: COLD,
    };
  },
  midnight: (m, cast) => {
    // One lamp, one screen, and a clock that has just turned.
    const h = 960, ink = CONCEPT_INK[conceptOf(m) ?? "dreamy"];
    return {
      h, bg: bg("rooms/rest-night", 0.5, 0.36, 1.06, 0.4), air: { colour: "#241a6a", a: 0.34 }, back: P.lights(64, 74) + P.glow(500, h * 0.5, 620, "#ffd9a0", 0.35, 380) + P.clock(846, 196, 1.08),
      people: arrange(cast, cycle("excited", "happy", "excited", "excited", "happy", "excited", "happy"), { h, y: h * 0.45, size: 0.92 }), tone: { colour: "#b7b6f6", a: 0.6, rim: "rgba(170,220,255,1)" },
      front: (p) => P.laptop(h) + P.confetti(91, 38, h * 0.8, [ink[1], ink[2], ink[3], ink[4]], p) + P.mug(118, h - 74, 0.95, "#ff8fc0"),
      light: P.glow(500, h - 60, 520, "#bfe4ff", 0.7, 330) + P.dust(67, 34, h * 0.6) + P.leak(h, "#ff9a5c", false, 0.35), film: [{ colour: "#6f8bff", mode: "soft-light", a: 0.3 }, { colour: "#1a1240", mode: "screen", a: 0.2 }],
    };
  },
  firstStage: (m, cast) => {
    // Han Seol's place that night: the side of the stage, between the cases and the light.
    const h = 960, concept = conceptOf(m), ink = CONCEPT_INK[concept ?? "dreamy"];
    return {
      h, bg: bg("bg/offstage", 0.62, 0.42, 1.12, 0.3), back: P.glow(640, 330, 560, ink[4], 0.55, 420),
      people: arrange(dressed(cast, concept), cycle("happy", "excited", "happy", "excited", "happy", "excited", "happy"), { h, y: h * 0.58, size: 0.88 }), tone: { colour: "#d6c0ff", a: 0.55, rim: "rgba(255,214,244,1)" },
      front: (p) => P.confetti(97, 46, h, [ink[1], ink[2], ink[3], "#fff"], p) + P.star(82, h - 84, 40, ink[3]) + P.star(912, h - 160, 30, "#fff"),
      light: P.beam(300, -40, 380, 460, h, ink[4], 0.26) + P.beam(780, -40, 640, 460, h, ink[2], 0.3) + P.leak(h, "#ff6fd0", true, 0.4) + P.dust(71, 50, h * 0.7) + P.twinkles(59, 10, h * 0.4, "#fff6d8"), film: CANDY,
    };
  },
  firstShow: (m, cast) => {
    // On the set, before the lights go off: a camera of the show came into the picture too.
    const h = 960, concept = conceptOf(m), ink = CONCEPT_INK[concept ?? "dreamy"], show = showOf(m), t = SHOW_TONE[show];
    return {
      h, bg: bg(`bg/show-${show}`, 0.5, t.y, 1.06, 0.3), back: P.glow(500, 360, 600, t.lamp, 0.4, 420),
      people: arrange(dressed(cast, concept), cycle("excited", "happy", "happy", "excited", "happy", "excited", "happy"), { h, y: h * 0.56, size: 0.88 }), tone: { colour: t.colour, a: 0.5, rim: t.rim },
      front: (p) => P.confetti(103, 34, h, [ink[1], ink[2], t.two, "#fff"], p) + CAMERA(842, h - 128) + P.star(84, h - 96, 38, t.lamp),
      light: P.beam(210, -40, 330, 420, h, t.lamp, 0.26) + P.beam(790, -40, 670, 420, h, t.two, 0.26) + P.leak(h, t.two, false, 0.35) + P.dust(73, 46, h * 0.7), film: CANDY,
    };
  },
  trophy: (m, cast) => {
    // It is heavier than it looks, and everybody wants to be close to it.
    const h = 1040, concept = conceptOf(m), ink = CONCEPT_INK[concept ?? "dreamy"], show = showOf(m), t = SHOW_TONE[show];
    return {
      h, bg: bg(`bg/show-${show}`, 0.5, t.y, 1.16, 0.5), back: P.glow(500, 420, 640, t.lamp, 0.55, 480),
      people: arrange(dressed(cast, concept), cycle("excited", "excited", "happy", "excited", "happy", "excited", "excited"), { h, y: h * 0.45, size: 0.88 }), tone: { colour: t.colour, a: 0.45, rim: t.rim },
      front: (p) => P.glow(500, h - 170, 300, "#fff0b8", 0.75, 230) + P.confetti(107, 60, h, ["#ffd45c", ink[1], ink[2], "#fff"], p) + `<g transform="translate(${500 - 60 * 2.05} ${h - 372}) scale(2.050)">${trophyArt(show, "memory-trophy")}</g>` + P.star(150, h - 120, 42, "#ffe27a") + P.star(868, h - 150, 34, "#fff"),
      light: P.beam(260, -40, 360, 460, h, "#fff0c4", 0.26) + P.beam(740, -40, 640, 460, h, t.lamp, 0.26) + P.leak(h, "#ffc46a", true, 0.4) + P.dust(79, 50, h * 0.7) + P.twinkles(61, 12, h * 0.5, "#fff6d8"), film: WARM,
    };
  },
  signing: (m, cast) => {
    // The bookstore after the last fan: flowers, pens without ink and the albums that are left.
    const h = 900, concept = conceptOf(m);
    return {
      h, bg: bg("bg/signing", 0.56, 0.38, 1.1, 0.35), back: P.glow(560, 300, 560, "#ffe2b0", 0.4, 380),
      people: arrange(dressed(cast, concept), cycle("happy", "excited", "happy", "happy", "excited", "happy", "excited"), { h, y: h * 0.47, size: 0.9 }), tone: { colour: "#ffe0c4", a: 0.55, rim: "rgba(255,226,170,1)" },
      front: TABLE(h), light: P.dust(83, 40, h * 0.6) + P.leak(h, "#ffb46b", false, 0.4) + P.twinkles(67, 7, h * 0.35, "#fff6d8"), film: WARM,
    };
  },
  secretFriend: (_, cast) => {
    // Three of them in the same scarf, because nobody measured it. The knot is still there.
    const h = 960, people = arrange(cast.slice(0, 3), cycle("excited", "happy", "happy"), { h, y: h * 0.47, size: 0.98 });
    return {
      h, bg: bg("bg/christmas", 0.4, 0.42, 1.04, 0.35), back: P.glow(150, 260, 460, "#ffd98a", 0.55) + P.lights(24, 66, ["#ff8b8b", "#a8f0c0", "#ffe9a0"]),
      people, tone: LAMPS, front: (p) => F.longScarf(p) + P.gift(104, h - 66, 0.9, "#8f7bff", "#ffe27a") + P.gift(912, h - 62, 0.86, "#5fd4ff", "#ff5fa2") + hats(p, (x, y, s, r, i) => (i === 2 ? P.santaHat(x - 6, y + 8 * s, s * 0.98, r / 2) : "")),
      light: P.snow(15, 26, h * 0.6, 6) + P.glow(110, 330, 420, "#ffd98a", 0.5) + P.bokeh(33, 15, h, ["#ff8b8b", "#a8f0c0", "#ffe9a0"]) + P.twinkles(19, 9, h * 0.5), film: WARM,
    };
  },
  firstSun: (_, cast) => {
    // The sky brightens over the city (a sky, never a sun with rays): cold noses, warm light and breath in the air.
    const h = 900, wool = [["#ff6f9c", "#c9386b"], ["#5fb4ff", "#2f73c4"], ["#ffd15a", "#d99a1e"], ["#8f7bff", "#5a45c4"], ["#6fd6b0", "#2f9a78"], ["#ff9a5c", "#cf5f28"], ["#e9e2ff", "#a894e0"]];
    return {
      h, bg: bg("bg/sunrise", 0.42, 0.4, 1.02, 0.2), back: P.glow(330, 300, 760, "#ffd9a8", 0.6, 170),
      people: arrange(cast, cycle("excited", "happy", "happy", "excited", "happy", "happy", "excited"), { h, y: h * 0.56, size: 0.9 }), tone: { colour: "#ffc6b0", a: 0.62, rim: "rgba(255,214,160,1)" },
      front: (p) => hats(p, (x, y, s, r, i) => F.beanie(x, y + 16 * s, s, r / 2, wool[i % 7][0], wool[i % 7][1])) + p.map((f, i) => (i % 2 ? "" : F.breath(f.x + f.half * (i % 4 ? -0.5 : 0.5), f.y + f.half * 0.55, f.half / 170, i % 4 ? -1 : 1))).join(""),
      light: P.glow(330, 260, 900, "#ffb98a", 0.5, 240) + P.snow(25, 18, h, 4) + P.leak(h, "#ff9a6a", false, 0.45) + P.dust(91, 34, h * 0.7, "#ffe6c4"), film: WARM,
    };
  },
  snowShoot: (m, cast) => {
    // The snowman was not in the script of the video. It is in the video.
    const h = 960, concept = conceptOf(m);
    return {
      h, bg: bg("bg/snowset", 0.6, 0.45, 1.06, 0.25), air: { colour: "#1b2f8a", a: 0.16 }, back: P.glow(640, 380, 460, "#fff2cf", 0.7) + F.snowman(846, 330, 0.92, 4),
      people: arrange(dressed(cast, concept), cycle("excited", "happy", "excited", "happy", "excited", "happy", "excited"), { h, x: 470, y: h * 0.6, size: 0.84 }), tone: { colour: "#b9ccff", a: 0.62, rim: "rgba(225,240,255,1)" },
      front: F.snowBank(h, 92) + P.clapper(164, h - 92, 0.86, -9),
      light: P.snow(35, 110, h, 9) + P.beam(640, 60, 520, 620, h, "#fff2cf", 0.2) + P.twinkles(29, 9, h * 0.5, "#eaf4ff"), film: COLD,
    };
  },
  sewingNight: (m, cast) => {
    // One lamp, seven needles, and a costume that has to be ready tomorrow.
    const h = 940, ink = CONCEPT_INK[conceptOf(m) ?? "dreamy"];
    return {
      h, bg: bg("bg/sewing", 0.56, 0.42, 1.08, 0.3), air: { colour: "#2a1470", a: 0.22 }, back: P.glow(500, 210, 520, "#ffdf9a", 0.7),
      people: arrange(cast, cycle("happy", "tired", "happy", "excited", "normal", "happy", "tired"), { h, y: h * 0.45, size: 0.9 }), tone: { colour: "#d9b8f0", a: 0.62, rim: "rgba(255,226,160,1)" },
      front: (p) => F.sewing(h, ink[1], ink[4]) + p.filter((f) => f.who.kind === "trainee" && f.who.face === (cast[0]?.kind === "trainee" ? cast[0].face : -1)).map((f) => F.oneButton(f.x + f.half * 0.98, f.y + f.half * 1.62, 0.8, ink[3])).join(""),
      light: P.beam(500, -20, 500, 860, h, "#ffe6b0", 0.42) + P.dust(97, 46, h * 0.8) + P.leak(h, "#ffb46b", false, 0.35), film: WARM,
    };
  },
  seollal: (_, cast) => {
    // The first soup of the year, and a grandmother who asks for the recipe.
    const h = 900;
    return {
      h, bg: bg("bg/seollal", 0.6, 0.1, 1.24, 0.3), back: P.glow(600, 160, 620, "#fff6de", 0.5) + P.lights(12, 40, ["#ff9a8a", "#ffe27a", "#8fc8ff"]),
      people: arrange(cast, cycle("excited", "happy", "happy", "excited", "happy", "excited", "happy"), { h, y: h * 0.45, size: 0.92 }), tone: DAY,
      front: F.soupTable(h) + F.familyCall(438, h - 158, 0.88, -6),
      light: P.beam(760, -40, 520, 620, h, "#fff3d4", 0.3) + P.glow(438, h - 180, 220, "#ffe2b0", 0.35) + P.leak(h, "#ffb46b", true, 0.35), film: WARM,
    };
  },
  corridor: (m, cast) => {
    // One of the seven and one of the five, with the light of the stage behind the door and a sweet for each.
    const h = SQUARE, [her] = dressed(cast.slice(0, 1), conceptOf(m)), people = arrange([her ?? { kind: "guest" }, { kind: "guest" }], cycle("excited", "normal"), { h, y: 430, size: 1.02 });
    return {
      h, bg: bg("bg/corridor", 0.5, 0.42, 1.02, 0.35), back: P.glow(505, 420, 420, "#fff2c4", 0.75),
      people: her ? people : people.slice(0, 1), tone: { colour: "#a9d0c8", a: 0.55, rim: "rgba(255,244,200,1)" },
      front: F.sweets(505, h - 142, 1.12) + P.twinkles(39, 8, h * 0.4, "#fffbe0"),
      light: P.glow(505, 380, 560, "#fff0c0", 0.45) + P.dust(89, 40, h * 0.8) + P.leak(h, "#5fd0c0", true, 0.35), film: [{ colour: "#6fc8b8", mode: "soft-light", a: 0.26 }, { colour: "#1a1240", mode: "screen", a: 0.2 }],
    };
  },
  fanMeeting: (m, cast) => {
    // Taken from the stage: the seven in front, and everybody they came to meet behind them.
    const h = 960, concept = conceptOf(m), [mid, light, pale] = FAN_TONES[(FAN_COLORS as readonly unknown[]).includes(m.vars?.color) ? (m.vars!.color as FanColor) : "violet"], tones = [mid, light, pale, "#ffe27a"];
    return {
      h, bg: bg("bg/meeting", 0.5, 0.1, 1.5, 1), air: { colour: "#3a1a6e", a: 0.45 }, back: P.glow(500, 240, 620, light, 0.5) + P.bunting(-6, [mid, light, pale, "#ff8fc0"]) + F.fansUp(5, 190, 9, 0.7, tones) + F.fansUp(8, 330, 7, 0.98, tones),
      people: arrange(dressed(cast, concept), cycle("excited", "happy", "excited", "happy", "excited", "excited", "happy"), { h, y: h * 0.66, size: 0.84 }), tone: { colour: "#f2d6f4", a: 0.5, rim: "rgba(255,236,250,1)" },
      front: (p) => F.letter(690, h - 84, 0.98, 9) + P.confetti(113, 40, h, [mid, light, "#ffe27a", "#fff"], p) + P.heart(76, h - 90, 1.05, -14, mid) + P.heart(930, h - 100, 1.15, 13, mid),
      light: P.beam(230, -40, 330, 420, h, "#fff0d4", 0.26) + P.beam(770, -40, 670, 420, h, "#ffd6f0", 0.26) + P.bokeh(43, 16, h * 0.5, [light, pale, "#ffe9b0"]) + P.leak(h, "#ffb46b", false, 0.35), film: CANDY,
    };
  },
  officialPhoto: (m, cast) => {
    // The one everybody is laughing in. The photographer kept the lamps in the picture, and nobody asked for another.
    const scene = officialScene(conceptOf(m) ?? "dreamy", cast), h = scene.h;
    return { ...scene, back: `${scene.back}${P.softbox(58, 250, 0.96)}${P.softbox(942, 262, 0.96, -1)}`, front: P.camera(842, h - 92, 1.05, -8) + P.star(96, h - 80, 36, "#fff") };
  },
};
/** The group portrait of the Fase, in the backdrop of the concept: for the album, and for the picture of the last screen. */
export function officialScene(concept: Concept, cast: Who[], h = 960, size = 0.84): Omit<Scene, "front"> {
  const ink = CONCEPT_INK[concept];
  // The row behind stands on a step: in this photo nobody covers anybody.
  return {
    h, bg: bg("bg/studio", 0.5, 0.4, 1, 1), back: F.BACKDROP[concept](h, ink) + P.glow(500, h * 0.42, 620, ink[4], 0.42, 430),
    people: arrange(dressed(cast, concept), cycle("excited", "excited", "happy", "excited", "happy", "excited", "excited"), { h, y: h * 0.62, size }).map((f) => (f.y < h * 0.52 ? { ...f, y: f.y - f.half * 0.34 } : { ...f, x: 500 + (f.x - 500) * 1.24 })), tone: { colour: "#fff2ea", a: 0.4, rim: "rgba(255,255,255,1)" },
    light: P.beam(120, -40, 380, 460, h, "#fff6e0", 0.2) + P.beam(880, -40, 620, 460, h, "#fff6e0", 0.2) + P.twinkles(71, 9, h * 0.35, "#fff"), film: [{ colour: "#ffd9c4", mode: "soft-light", a: 0.24 }],
  };
}
/** The camera of the show, from the side, with its red light. */
const CAMERA = (x: number, y: number) => `<g transform="translate(${x} ${y}) rotate(-7)" stroke="${P.INK}" stroke-width="9" stroke-linejoin="round"><path d="M-10 60L-60 190M20 60L70 190M5 60V190" stroke-width="16"/><rect x="-92" y="-62" width="168" height="124" rx="16" fill="#3a2c5c"/><path d="M-92 -36L-150 -62V62L-92 36Z" fill="#241a40"/><rect x="-40" y="-100" width="86" height="38" rx="9" fill="#5a478a"/><circle cx="46" cy="-28" r="13" fill="#ff3f5a"/><path d="M-64 24H30" stroke="#8f7fc0"/></g>`;
/** The end of the table: a cloth, albums signed on the cover, pens and small flowers. */
const TABLE = (h: number) => `<g stroke="${P.INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M-20 ${h - 150}H1020V${h + 20}H-20Z" fill="#fff3e2"/><path d="M-20 ${h - 106}H1020" stroke="#e8c9a4" stroke-width="10"/>${[[170, -8, "#ff8fc0"], [372, 6, "#8f7bff"], [640, -5, "#46c8b0"], [846, 9, "#ffb648"]].map(([x, r, c]) => `<g transform="translate(${x} ${h - 128}) rotate(${r})"><path d="M-78 -28H70L92 40H-96Z" fill="${c}"/><path d="M-52 18C-30 -20 -20 -14 -18 6S8 14 24 -8 46 8 60 -2" fill="none" stroke="#fff" stroke-width="7"/></g>`).join("")}<path d="M494 ${h - 92}L566 ${h - 132}" stroke-width="20"/><path d="M494 ${h - 92}L566 ${h - 132}" stroke="#ff5fa2" stroke-width="9"/></g>`;

export function sceneOf(m: Memory): Scene {
  const { front, ...scene } = MAKE[m.id](m, m.cast.slice(0, 7).map((p): Who => ({ kind: "trainee", face: p.face })));
  return { ...scene, front: typeof front === "function" ? front(scene.people) : front };
}

/** How the empty frame hints at the photo: its shape and how many people it waits for. */
export const FRAME: Record<MemoryId, { h: number; people: number; tint: string }> = {
  opening: { h: SQUARE, people: 1, tint: "#ffd9a8" }, firstThree: { h: SQUARE, people: 3, tint: "#ffc9dc" }, firstJob: { h: TALL, people: 1, tint: "#ffc2dc" }, firstStreet: { h: SQUARE, people: 3, tint: "#d9c4ff" },
  firstClick: { h: SQUARE, people: 2, tint: "#ffc2dc" }, birthday: { h: 860, people: 5, tint: "#ffe0a0" }, lateNight: { h: TALL, people: 1, tint: "#b9c4f5" }, vanta: { h: SQUARE, people: 1, tint: "#c9cbe6" },
  cafeOpen: { h: SQUARE, people: 4, tint: "#ffd0d8" }, streetTop: { h: SQUARE, people: 3, tint: "#d9c4ff" }, fullHouse: { h: WIDE, people: 7, tint: "#ffd2b8" }, christmas: { h: 860, people: 5, tint: "#c4ecd2" },
  showcase: { h: SQUARE, people: 3, tint: "#d0c4ff" }, showcaseTop: { h: TALL, people: 3, tint: "#ffe6a0" }, newsDay: { h: WIDE, people: 5, tint: "#b9d4f5" },
  newYear: { h: WIDE, people: 5, tint: "#c0c4f5" }, firstEval: { h: WIDE, people: 5, tint: "#c4e2ec" }, traineeOfMonth: { h: TALL, people: 1, tint: "#ffe6a0" }, evalTop: { h: TALL, people: 1, tint: "#ffe6a0" },
  firstStaff: { h: SQUARE, people: 2, tint: "#ffdcb0" }, staffStayed: { h: SQUARE, people: 2, tint: "#ffd2b0" }, studioOpen: { h: SQUARE, people: 3, tint: "#cfc0ff" }, dormOpen: { h: WIDE, people: 5, tint: "#c8e4f5" },
  practiceOpen: { h: SQUARE, people: 4, tint: "#c0ecdf" }, harmonyHigh: { h: WIDE, people: 7, tint: "#ffc4e4" }, fans3000: { h: 900, people: 5, tint: "#ffc2dc" },
  firstVideo: { h: TALL, people: 1, tint: "#ffc2dc" }, allVideos: { h: 860, people: 7, tint: "#d9c4ff" }, recording: { h: SQUARE, people: 3, tint: "#cfc0ff" }, songOut: { h: SQUARE, people: 3, tint: "#ffe6a0" }, fandom: { h: 900, people: 7, tint: "#ffc4e4" },
  blossoms: { h: 880, people: 5, tint: "#ffd0e4" }, fair: { h: SQUARE, people: 4, tint: "#ffe0a0" }, radio: { h: SQUARE, people: 3, tint: "#ffd2b0" }, finalNight: { h: 860, people: 7, tint: "#d9c4ff" }, ourSeven: { h: 900, people: 7, tint: "#ffe6a0" },
  concept: { h: 960, people: 7, tint: "#d9c4ff" }, firstRehearsal: { h: 880, people: 7, tint: "#ffc4e4" },
  mvSet: { h: 960, people: 7, tint: "#ffe6a0" }, countdown: { h: 960, people: 7, tint: "#d9c4ff" }, midnight: { h: 960, people: 7, tint: "#b9c4f5" }, firstStage: { h: 960, people: 7, tint: "#ffc4e4" },
  firstShow: { h: 960, people: 7, tint: "#c9c4ff" }, trophy: { h: 1040, people: 7, tint: "#ffe6a0" }, signing: { h: 900, people: 7, tint: "#ffdcb0" },
  secretFriend: { h: 960, people: 3, tint: "#c4ecd2" }, firstSun: { h: 900, people: 7, tint: "#ffd0b8" }, snowShoot: { h: 960, people: 7, tint: "#c0d4f8" }, sewingNight: { h: 940, people: 7, tint: "#d9c4ff" },
  seollal: { h: 900, people: 7, tint: "#ffe0b0" }, corridor: { h: SQUARE, people: 2, tint: "#bfe4dc" }, fanMeeting: { h: 960, people: 7, tint: "#ffc4e4" }, officialPhoto: { h: 960, people: 7, tint: "#ffe6a0" },
};
