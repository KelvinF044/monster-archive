import type { Judgement, Lane, Performer, SectionId, StageSceneHandle, StageSceneProps } from "../contract.ts";
import { createCrowd, createSeats, type Crowd } from "./crowd.ts";
import { createFormation, type Formation } from "./formation.ts";
import { makeLayout, type Layout } from "./plan.ts";
import { createLed, type Led, type LedState } from "./led.ts";
import { LANE_COLORS } from "./notes.ts";
import { CONCEPT_PALETTES, PALETTES, mix, type Palette } from "./palette.ts";
import { createActor, dressActor, drawActor, drawGlitter, lightActor, poseActor, react, type Actor } from "./performers.ts";
import { SHOW_LAMPS, showImage, showOf, showPalette } from "./shows.ts";
import { MARGIN, buildRiser, buildSet, floorPool, headLamp, type StageSet } from "./set.ts";
import { beam, canvas, clearShelf, flare, glow, haze, loadImage, ring, seeded, shelve, type Shelf, type Sprite } from "./sprites.ts";

/**
 * Draws the whole stage on one canvas, back to front: place, LED wall, floor, beams, performers, edge of
 * the stage, sparks and confetti, audience. No React here; StageScene.tsx only plugs it to the page.
 *
 * Cheap on purpose: soft things are stamped from small pictures, light beams are painted in a buffer a
 * third of the size, one performer is re-lit per frame, and quality drops by itself on slow phones.
 */
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const soft = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** For the lab page only: freeze the quality level, read frame times, step frame by frame. */
export const STAGE_LAB: { lockQuality: boolean; manual: boolean; step: ((t: number, dt: number) => void) | null; times: number[] | null; quality: number; build: number } = {
  lockQuality: false, manual: false, step: null, times: null, quality: 0, build: 0,
};

type Shot = { who: number; z: number; to: number; beats: number; dx: number };
const SHOTS: Record<SectionId, Shot[]> = {
  intro: [{ who: -1, z: 0, to: 0.12, beats: 16, dx: 0 }],
  verse: [{ who: 1, z: 0.62, to: 0.74, beats: 8, dx: 0.1 }, { who: 0, z: 0.7, to: 0.8, beats: 8, dx: -0.1 }, { who: 2, z: 0.7, to: 0.8, beats: 8, dx: 0.1 }, { who: -1, z: 0.05, to: 0.15, beats: 8, dx: 0 }],
  rap: [{ who: 1, z: 0.6, to: 0.74, beats: 8, dx: -0.1 }, { who: -1, z: 0.1, to: 0.2, beats: 8, dx: 0 }],
  bridge: [{ who: 1, z: 0.5, to: 0.8, beats: 16, dx: 0 }],
  pre: [{ who: 1, z: 0.2, to: 0.75, beats: 16, dx: 0 }],
  chorus: [{ who: -1, z: 0, to: 0.1, beats: 8, dx: 0 }, { who: 0, z: 0.55, to: 0.65, beats: 4, dx: -0.05 }, { who: 2, z: 0.55, to: 0.65, beats: 4, dx: 0.05 }, { who: 1, z: 0.8, to: 0.95, beats: 8, dx: 0 }, { who: -1, z: 0.12, to: 0, beats: 8, dx: 0 }],
  killing: [{ who: 9, z: 0.35, to: 1, beats: 7, dx: 0 }],
  outro: [{ who: -1, z: 0.25, to: 0, beats: 16, dx: 0 }],
};

/** With seven the picture stays wide when the places change, so the travelling is seen, and closes in on whoever sings. */
const SEVEN: Record<SectionId, Shot[]> = {
  intro: [{ who: -1, z: 0, to: 0.1, beats: 16, dx: 0 }],
  verse: [{ who: -1, z: 0.06, to: 0.12, beats: 5, dx: 0 }, { who: 1, z: 0.42, to: 0.56, beats: 9, dx: 0.08 }, { who: -1, z: 0.12, to: 0.04, beats: 6, dx: 0 }, { who: 1, z: 0.4, to: 0.52, beats: 8, dx: -0.08 }],
  rap: [{ who: -1, z: 0.1, to: 0.04, beats: 4, dx: 0 }, { who: 1, z: 0.4, to: 0.6, beats: 8, dx: -0.12 }, { who: -1, z: 0.05, to: 0.14, beats: 8, dx: 0 }],
  pre: [{ who: -1, z: 0.04, to: 0.1, beats: 5, dx: 0 }, { who: 1, z: 0.2, to: 0.62, beats: 11, dx: 0 }],
  chorus: [{ who: -1, z: 0, to: 0.06, beats: 12, dx: 0 }, { who: 1, z: 0.4, to: 0.5, beats: 5, dx: 0.06 }, { who: -1, z: 0.1, to: 0, beats: 11, dx: 0 }, { who: 0, z: 0.36, to: 0.42, beats: 4, dx: -0.04 }, { who: 2, z: 0.36, to: 0.42, beats: 4, dx: 0.04 }],
  bridge: [{ who: -1, z: 0, to: 0.08, beats: 9, dx: 0 }, { who: 1, z: 0.34, to: 0.62, beats: 9, dx: 0 }],
  killing: [{ who: 9, z: 0.22, to: 0.82, beats: 7, dx: 0 }],
  outro: [{ who: -1, z: 0.2, to: 0, beats: 16, dx: 0 }],
};

const MAX_P = 260;
/** Particle kinds: 0 off, 1 spark, 2 confetti, 3 petal, 4 dust, 5 ember (goes up), 6 bubble of light. */
type Pool = { kind: Uint8Array; x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array; life: Float32Array; max: Float32Array; size: Float32Array; a: Float32Array; va: Float32Array; c: Uint8Array; next: number };

/** Where a show was when it had to be painted again (the graphics card restarted in the middle of it). */
export type ShowPoint = { section: SectionId; since: number; hype: number; ended: boolean; good: boolean; end: number; quality: number };
/** Quality the last stage of this visit ended with: the next one starts close to it instead of stuttering first. */
let settled = 0;
/** The player asked for the full picture: try it again, whatever happened before. */
export const tryFull = () => { settled = 0; };

export function createStage(target: HTMLCanvasElement, props: Pick<StageSceneProps, "venue" | "style" | "beat" | "performers" | "laneOf" | "killing" | "time" | "light" | "sticks" | "fronts" | "concept" | "empty"> & { /** Fase 2: up to four reserves who dance far behind the seven. */ backup?: Performer[] }, calm: boolean, from?: ShowPoint) {
  const x = target.getContext("2d", { alpha: false })!;
  /** Everything painted for this show, and what depends on the size of the screen. */
  const mine: Shelf = new Set(), place: Shelf = new Set();
  const shelved = shelve(mine);
  // With a fan club of our own, the whole audience brings its colour.
  const plain: Palette = props.concept ? { ...CONCEPT_PALETTES[props.concept], style: props.style } : PALETTES[props.style];
  // A music show is a hall with a painting instead of the LED wall.
  const show = showOf(props.venue), venue = show ? "hall" as const : props.venue, own = show ? showPalette(plain, show) : plain;
  const pal: Palette = props.sticks ? { ...own, sticks: props.sticks } : own;
  const count = Math.max(1, props.performers.length);
  /** Seven on stage: places that change with each part of the song. Null with up to three, where nothing below applies. */
  const seven: Formation | null = count > 3 ? createFormation(count, props.fronts ?? {}, [props.laneOf[0], props.laneOf[1], props.laneOf[2]], props.beat) : null;
  const star0 = Math.min(seven ? props.fronts?.killing?.[1] ?? props.killing : props.killing, count - 1);
  let riser: Sprite | null = null;
  let L!: Layout, set!: StageSet, crowd!: Crowd, led!: Led;
  // Phones with little memory start one level down.
  const modest = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  /** Density the set was painted with (the quality can drop later). */
  let dpr0 = 1;
  let dpr = 1, quality = STAGE_LAB.quality || (STAGE_LAB.lockQuality ? 0 : Math.max(modest ? 1 : 0, props.light ? 2 : 0, settled - 1, from?.quality ?? 0)), ready = false, dead = false, street: HTMLImageElement | null = null;
  let light!: Sprite, lx!: Ctx, ls = 0.34, mirror!: Sprite, mrx!: Ctx, mirrorMask!: Sprite;
  const actors: Actor[] = [];
  /** The reserves: always at the back, darker, and lit once in a while. */
  const extras: Actor[] = [], dancers = seven ? (props.backup ?? []).slice(0, 4) : [];

  // Shared stamps.
  const beams = pal.beams.map((c) => beam(c, 128, 384, 0.6));
  const spot = beam(mix(pal.beams[0], "#ffffff", 0.72), 160, 384, 0.8);
  const warm = beam("#ffcf8f", 160, 256, 1);
  const pools = pal.beams.map((c) => floorPool(c));
  const lens = pal.beams.map((c) => glow(c, 64, 0.8));
  const halo = LANE_COLORS.map((c) => glow(c, 128, 0.3));
  const spark = LANE_COLORS.map((c) => flare(c, 64));
  const glint = flare("#fff3d8", 64);
  const bulb = glow("#ffcb7d", 48, 0.7);
  const windowLight = glow("#ffb25e", 64, 0.5);
  const smoke = [haze(pal.haze[0], 71), haze(pal.haze[1], 83)];
  const lamp = headLamp(pal, 22);
  const ember = props.concept === "rebel" ? glow("#ff6a2b", 48, 0.8) : null, bubble = props.concept === "dreamy" || props.concept === "retro" ? ring(pal.beams[0]) : null;
  const shine = show ? SHOW_LAMPS[show].map(([, , , c]) => c).map((c, i, all) => (all.indexOf(c) === i ? glow(c, 96, 0.12) : null)) : [], shineOf = (i: number) => shine[show ? SHOW_LAMPS[show].findIndex(([, , , c]) => c === SHOW_LAMPS[show][i][3]) : 0];
  const wash = [glow(pal.haze[0], 96, 0), glow(pal.haze[1], 96, 0)];
  const rand = seeded(1234);

  /* --------------------------------- state -------------------------------- */
  let section: SectionId = from?.section ?? "intro", since0 = from?.since ?? props.time() / props.beat, sectionDone = 0;
  let hypeTo = from?.hype ?? 0.25, hype = hypeTo, burst = 0, burstAt = -9, ended = from?.ended ?? false, endGood = from?.good ?? true, end = from?.end ?? 0;
  let relit = 0, slow = 0, frames = 0, avg = 16;
  /** 1 when the one in the middle stands in front of the other two (phone only). */
  let upfront = 0;
  const cam = { x: 0, y: 0, z: 1, shot: -1, fromX: 0, fromZ: 0, at: 0 };
  let camZ = 0;
  const lamps: number[] = [];
  const ledState: LedState = { t: 0, b: 0, section, since: 0, hype, live: null, faceX: 0.5, faceY: 0.4, end: 0, calm };
  const P: Pool = {
    kind: new Uint8Array(MAX_P), x: new Float32Array(MAX_P), y: new Float32Array(MAX_P), vx: new Float32Array(MAX_P), vy: new Float32Array(MAX_P), life: new Float32Array(MAX_P),
    max: new Float32Array(MAX_P), size: new Float32Array(MAX_P), a: new Float32Array(MAX_P), va: new Float32Array(MAX_P), c: new Uint8Array(MAX_P), next: 0,
  };
  const puff = (kind: number, px: number, py: number, vx: number, vy: number, life: number, size: number, c: number) => {
    const i = P.next; P.next = (P.next + 1) % (quality > 1 ? 120 : MAX_P);
    P.kind[i] = kind; P.x[i] = px; P.y[i] = py; P.vx[i] = vx; P.vy[i] = vy; P.life[i] = 0; P.max[i] = life; P.size[i] = size; P.a[i] = rand() * TAU; P.va[i] = (rand() - 0.5) * 9; P.c[i] = c;
  };

  /* --------------------------------- setup -------------------------------- */
  // Seven pictures instead of three: on a phone they are painted at the size they are seen, which is less than half of the memory.
  const tallest = seven ? Math.min(608, Math.max(400, Math.round(makeLayout(Math.max(1, target.clientWidth), Math.max(1, target.clientHeight), venue, count).ph * Math.min(window.devicePixelRatio || 1, 1.5)))) : 608;
  props.performers.forEach((p, i) => actors.push(createActor(p, i, tallest)));
  dancers.forEach((p, i) => extras.push(createActor(p, i, Math.min(tallest, 380))));
  shelved();

  /** Size of the picture for the current quality. Cheap: the painted set is kept. */
  function measure() {
    const { W, H } = L, small = Math.min(W, H) < 560;
    const cap = [small ? 1.5 : 2, 1.25, 1, 0.8][quality], share = [1, 0.9, 0.75, 0.62][quality];
    // Never more than about 2.6 million pixels: big screens do not need every one of them. The notes are on
    // another canvas and stay sharp.
    dpr = Math.min((window.devicePixelRatio || 1) * share, cap, Math.sqrt((quality ? 1.5e6 : 2.6e6) / (W * H)));
    target.width = Math.round(W * dpr); target.height = Math.round(H * dpr);
    x.imageSmoothingQuality = "medium";
    ls = quality > 1 ? 0.24 : 0.34;
    if (light) { light.width = 0; place.delete(light); }
    const done = shelve(place);
    [light, lx] = canvas(W * ls, H * ls);
    done();
  }

  function build() {
    clearShelf(place);
    L = makeLayout(Math.max(1, target.clientWidth), Math.max(1, target.clientHeight), venue, count);
    measure();
    const done = shelve(place);
    dpr0 = dpr;
    set = buildSet(pal, L, Math.min(dpr, 1.6), street, show);
    crowd = props.empty ? createSeats(pal, L, dpr) : createCrowd(venue, pal, L, dpr);
    if (seven) riser = buildRiser(pal, L, Math.min(dpr, 1.6));
    const lw = L.portrait ? 300 : 460;
    led = createLed(pal, lw, Math.max(60, Math.round((lw * L.wall.h) / L.wall.w)));
    // Reflection of the wall on the floor: fades to the sides and towards us.
    [mirror, mrx] = canvas(lw * 0.6, lw * 0.6 * 0.32);
    const [mask, mk] = canvas(mirror.width, mirror.height);
    const side = mk.createLinearGradient(0, 0, mask.width, 0); side.addColorStop(0, "rgba(0,0,0,0)"); side.addColorStop(0.16, "#000"); side.addColorStop(0.84, "#000"); side.addColorStop(1, "rgba(0,0,0,0)");
    mk.fillStyle = side; mk.fillRect(0, 0, mask.width, mask.height); mk.globalCompositeOperation = "destination-in";
    const deep = mk.createLinearGradient(0, 0, 0, mask.height); deep.addColorStop(0, "#000"); deep.addColorStop(1, "rgba(0,0,0,0)"); mk.fillStyle = deep; mk.fillRect(0, 0, mask.width, mask.height);
    mirrorMask = mask;
    done();
    lamps.length = 0;
    for (let i = 0; i < set.heads.length; i++) lamps.push(0);
  }

  async function load() {
    const jobs: Promise<unknown>[] = props.performers.map((p: Performer, i) => dressActor(actors[i], p, pal, venue !== "street" && !show && i === star0, mine, () => dead, Boolean(seven)));
    if (show) jobs.push(loadImage(showImage(show)).then((img) => { street = img; }));
    dancers.forEach((p, i) => jobs.push(dressActor(extras[i], p, pal, false, mine, () => dead, true)));
    if (venue === "street") jobs.push(loadImage("/games/monster-stage/rooms/street.webp").then((img) => { street = img; }));
    await Promise.all(jobs);
    if (dead) return;
    const t0 = performance.now();
    build();
    STAGE_LAB.build = performance.now() - t0;
    ready = true;
  }

  /* --------------------------------- camera ------------------------------- */
  function camera(b: number, dt: number) {
    if (calm) { cam.x = 0; cam.y = 0; cam.z = 1; return; }
    const list = (seven ? SEVEN : SHOTS)[section];
    let total = 0;
    for (let i = 0; i < list.length; i++) total += list[i].beats;
    const once = section === "killing" || section === "intro" || section === "outro" || section === "pre";
    let at = Math.max(0, b - since0), index = 0;
    at = once ? Math.min(at, total - 0.001) : at % total;
    while (at >= list[index].beats) { at -= list[index].beats; index++; }
    const shot = ended ? SHOTS.outro[0] : list[index];
    let who = shot.who === 9 ? star0 : seven && shot.who >= 0 ? seven.front()[shot.who] : shot.who;
    if (who >= count) who = count - 1;
    const tz = ended ? 0.3 * soft(end) : shot.z + (shot.to - shot.z) * soft(at / shot.beats);
    const tx = who < 0 || ended ? 0 : (actors[who].px - L.W / 2) * 0.92 + shot.dx * L.ph * (at / shot.beats - 0.5);
    const key = index + (section === "chorus" ? 10 : section === "verse" ? 20 : section === "killing" ? 30 : 40);
    // A clean cut when the section changes; quick eased moves inside it.
    const middle = who === 1 && !ended ? 1 : 0;
    if (cam.shot === -1 || (sectionDone === 0 && !seven)) { camZ = tz; cam.x = tx; sectionDone = 1; upfront = middle; }
    upfront = clamp(upfront + (middle ? dt : -dt) * 3.2, 0, 1);
    cam.shot = key;
    sectionDone = 1;
    const k = 1 - Math.exp(-dt * (seven ? 3 : 5.5));
    camZ += (tz - camZ) * k; cam.x += (tx - cam.x) * k;
    const close = L.portrait ? 0.4 : 0.3;
    cam.z = 1 + camZ * close;
    cam.y = L.portrait ? camZ * L.H * 0.012 : camZ * L.H * 0.06;
    // Tiny handheld life.
    cam.x += Math.sin(b * 0.31) * 0.02 * dt * L.W * 0.1;
  }

  /* ---------------------------------- light -------------------------------- */
  function aim(i: number, n: number, b: number, sec: SectionId): number {
    const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    const slowly = calm ? 0 : 1;
    if (ended) return u * -0.75 + Math.sin(b * 0.4 + i) * 0.05 * slowly;
    switch (sec) {
      case "intro": return u * -0.25;
      case "verse": return u * -0.32 + Math.sin(b * Math.PI * 0.125 + i * 0.9) * 0.26 * slowly;
      case "pre": return u * (0.5 - soft((b - since0) / 8) * 0.95);
      case "chorus": {
        const bar = Math.floor(b / 4) % 4, w = Math.sin(b * Math.PI * 0.25 + (i % 2 ? Math.PI : 0));
        return bar === 0 ? u * 0.7 + w * 0.12 * slowly : bar === 1 ? (i % 2 ? -0.42 : 0.42) + w * 0.22 * slowly : bar === 2 ? w * 0.6 * slowly - u * 0.1 : -u * 0.55 + w * 0.1 * slowly;
      }
      case "killing": return clamp((actors[star0].px - set.heads[i].x) / (L.base - L.truss), -1.1, 1.1) * -1;
      default: return u * 0.45 + Math.sin(b * 0.2 + i) * 0.08 * slowly;
    }
  }
  function power(i: number, b: number, sec: SectionId): number {
    const pulse = calm ? 0.4 : Math.exp(-2.6 * (b - Math.floor(b)));
    const odd = i % 2 === Math.floor(b) % 2 ? 1 : 0.62;
    switch (sec) {
      case "intro": return i % 3 === 1 ? 0.34 : 0.1;
      case "verse": return (i % 3 === Math.floor(b / 4) % 3 ? 0.62 : 0.26) * (0.8 + 0.2 * pulse);
      case "pre": return 0.35 + 0.4 * soft((b - since0) / 8);
      case "chorus": return (calm ? 0.75 : odd) * (0.78 + 0.3 * pulse);
      case "killing": return 0.4;
      default: return 0.3;
    }
  }

  function paintLight(b: number, t: number) {
    const { W, H } = L;
    lx.setTransform(ls, 0, 0, ls, 0, 0);
    lx.globalCompositeOperation = "copy"; lx.globalAlpha = 1; lx.fillStyle = "#000"; lx.fillRect(0, 0, W, H);
    lx.globalCompositeOperation = "lighter";
    // Haze first, so the beams burn through it.
    const drift = calm ? 0 : t * W * 0.012;
    const lift = section === "chorus" || section === "killing" || ended ? 1 : 0.7;
    for (let i = 0; i < 3; i++) {
      const w = W * (L.portrait ? 2.1 : 1.35), px = ((drift * (1 + i * 0.6) + i * w * 0.37) % w) - w;
      lx.globalAlpha = (venue === "street" ? 0.09 : 0.2) * lift;
      const hh = H * (0.26 + i * 0.05), py = L.horizon - H * (0.17 - i * 0.05);
      lx.drawImage(smoke[i % 2], px, py, w, hh); lx.drawImage(smoke[i % 2], px + w, py, w, hh);
    }
    const n = set.heads.length;
    const live = Math.max(2, Math.round(n * clamp((quality > 1 ? 0.35 : 0.42) + hype * 0.75, 0.3, quality > 1 ? 0.6 : 1)));
    for (let i = 0; i < n; i++) {
      // Lamps join in from the centre outwards as the audience warms up.
      const order = Math.abs(i - (n - 1) / 2) * 2;
      const on = order < live ? 1 : 0;
      const want = on * (ended ? (endGood ? 0.95 : 0.45) : power(i, b, section)) * (0.62 + hype * 0.5);
      lamps[i] += (want - lamps[i]) * 0.16;
      if (lamps[i] < 0.02) continue;
      const a = aim(i, n, b, section), h = set.heads[i];
      const len = H * (L.portrait ? 0.8 : 1.05), w = len * 0.34;
      const s = Math.sin(a), c = Math.cos(a);
      const color = section === "killing" && !ended ? 0 : (i + (section === "chorus" ? Math.floor(b / 8) : 0)) % 3;
      lx.setTransform(c * ls, s * ls, -s * ls, c * ls, h.x * ls - cam.x * 0.3 * ls, h.y * ls);
      lx.globalAlpha = clamp(lamps[i] * 0.8, 0, 1);
      lx.drawImage(beams[color], -w / 2, 0, w, len);
    }
    lx.setTransform(ls, 0, 0, ls, 0, 0);
    if (venue === "street") {
      for (let i = 0; i < set.lamps.length; i++) {
        const [px, py, s] = set.lamps[i], h = 520 * s;
        lx.globalAlpha = 0.34; lx.drawImage(warm, px - h * 0.42 - cam.x * 0.35, py, h * 0.84, h);
      }
      // Two small colour lamps on the ground, once people gather.
      const up = clamp((hype - 0.2) * 1.6, 0, 1) * (section === "chorus" || section === "killing" || ended ? 1 : 0.55);
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1, px = W / 2 + side * L.ph * (0.5 + (i > 1 ? 0.55 : 0)), a = side * (0.24 + (calm ? 0 : Math.sin(b * Math.PI * 0.25 + i) * 0.16)), s = Math.sin(a), c = Math.cos(a);
        const len = L.ph * 1.7, w = len * 0.34;
        lx.setTransform(-c * ls, -s * ls, s * ls, -c * ls, (px - cam.x * 0.7) * ls, (L.base - L.ph * 0.1) * ls);
        lx.globalAlpha = up * 0.62; lx.drawImage(beams[i % 3], -w / 2, 0, w, len);
      }
      lx.setTransform(ls, 0, 0, ls, 0, 0);
    }
    // The spotlight of the killing part.
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.spot < 0.02) continue;
      const len = L.base - L.truss + L.ph * 0.1, w = L.ph * 1.15;
      lx.globalAlpha = a.spot * 0.8;
      lx.drawImage(spot, a.x - w / 2 - cam.x * 0.7, L.truss - H * 0.03, w, len);
    }
    lx.globalAlpha = 1;
  }

  /* -------------------------------- particles ------------------------------ */
  function particles(dt: number, b: number) {
    const { W, H } = L, unit = Math.min(W, H * 0.7) / 390;
    for (let i = 0; i < MAX_P; i++) {
      const k = P.kind[i];
      if (!k) continue;
      P.life[i] += dt;
      const life = P.life[i] / P.max[i];
      if (life >= 1 || P.y[i] > H * 1.02) { P.kind[i] = 0; continue; }
      P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.a[i] += P.va[i] * dt;
      if (k === 1) {
        P.vy[i] += H * 0.75 * dt; P.vx[i] *= 1 - dt * 1.4;
        const s = P.size[i] * (1 - life * 0.6);
        x.globalCompositeOperation = "lighter"; x.globalAlpha = (1 - life) * 0.95;
        x.drawImage(P.c[i] === 9 ? glint : spark[P.c[i]], P.x[i] - s / 2, P.y[i] - s / 2, s, s);
      } else if (k === 5) {
        P.vx[i] += Math.sin(P.a[i] + life * 9) * 26 * unit * dt; P.vy[i] *= 1 - dt * 0.25;
        const s = P.size[i] * (1 - life * 0.5);
        x.globalCompositeOperation = "lighter"; x.globalAlpha = (1 - life) * (0.55 + 0.45 * Math.sin(P.a[i] * 3));
        x.drawImage(ember!, P.x[i] - s / 2, P.y[i] - s / 2, s, s);
      } else if (k === 6) {
        P.x[i] += Math.sin(P.a[i] * 0.4) * 9 * unit * dt;
        const s = P.size[i] * (0.7 + life * 0.5);
        x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.sin(life * Math.PI) * 0.75;
        x.drawImage(P.c[i] % 3 ? bubble! : glint, P.x[i] - s / 2, P.y[i] - s / 2, s, s);
      } else if (k === 4) {
        x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.sin(life * Math.PI) * 0.5;
        const s = P.size[i]; x.drawImage(glint, P.x[i] - s / 2, P.y[i] - s / 2, s, s);
      } else {
        const drag = k === 3 ? 2 : 1.5;
        P.vx[i] += (Math.sin(P.a[i] * 0.7 + i) * 22 * unit - P.vx[i]) * dt * drag;
        P.vy[i] += ((k === 3 ? 34 : 74) * unit * (0.7 + (i % 5) * 0.14) - P.vy[i]) * dt * drag;
        const s = P.size[i], flip = Math.cos(P.a[i] * (k === 3 ? 0.6 : 1.3));
        const c = Math.cos(P.a[i] * 0.5), n = Math.sin(P.a[i] * 0.5);
        x.globalCompositeOperation = "source-over"; x.globalAlpha = Math.min(1, (1 - life) * 4) * (0.72 + 0.28 * Math.abs(flip));
        x.fillStyle = pal.confetti[P.c[i] % pal.confetti.length];
        x.setTransform(c * dpr, n * dpr, -n * flip * dpr, c * flip * dpr, P.x[i] * dpr, P.y[i] * dpr);
        if (k === 3) { x.beginPath(); x.ellipse(0, 0, s * 0.62, s * 0.4, 0, 0, TAU); x.fill(); } else x.fillRect(-s * 0.32, -s * 0.5, s * 0.64, s);
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    if (calm) return;
    // Ambient: dust in the light, petals in the ballad, cold sparks at the edge of the big stage.
    const every = (hz: number) => Math.floor((b * props.beat) * hz) !== Math.floor((b * props.beat - dt) * hz);
    if (every(5)) puff(4, rand() * W, L.truss + rand() * (L.base - L.truss), (rand() - 0.5) * 8, -4 - rand() * 8, 3 + rand() * 2, unit * (3 + rand() * 6), 9);
    const big = section === "chorus" || section === "killing" || ended;
    if (props.style === "ballad" && !props.concept && big && every(quality > 1 ? 3 : 7)) puff(3, rand() * W * 1.1, -10, -14, 30 * unit, 7, unit * (7 + rand() * 6), Math.floor(rand() * 5));
    // Each concept has its own air: silver paper, embers, party confetti, golden dots, bubbles.
    if (props.concept) {
      const thin = quality > 1 ? 0.45 : 1, more = big ? 1 : 0.35;
      if (props.concept === "elegant" && every(7 * thin * more)) puff(3, rand() * W * 1.05, -10, -8, 26 * unit, 8, unit * (4 + rand() * 5), Math.floor(rand() * 4));
      if (props.concept === "rebel" && every(26 * thin * more)) puff(5, rand() * W, L.base + rand() * H * 0.04, (rand() - 0.5) * 40 * unit, -H * (0.1 + rand() * 0.2), 2.2 + rand() * 1.6, unit * (5 + rand() * 10), 0);
      if (props.concept === "colorful" && big && every(11 * thin)) puff(2, rand() * W, -10, (rand() - 0.5) * 30, 60 * unit, 6, unit * (7 + rand() * 6), Math.floor(rand() * 5));
      if (props.concept === "retro" && every(12 * thin * more)) puff(6, rand() * W, L.truss + rand() * (L.base - L.truss) * 0.9, (rand() - 0.5) * 10 * unit, 14 * unit, 2 + rand() * 2, unit * (7 + rand() * 12), 3);
      if (props.concept === "dreamy" && every(9 * thin * (more + 0.3))) puff(6, rand() * W, L.base - rand() * L.ph * 0.4, (rand() - 0.5) * 14 * unit, -H * (0.025 + rand() * 0.05), 5 + rand() * 2.5, unit * (9 + rand() * 20), 1 + Math.floor(rand() * 3));
    }
    if (venue === "hall" && ((section === "killing" && hype > 0.45) || (ended && endGood && end < 0.98)) && every(quality > 1 ? 10 : 26)) {
      for (let s = -1; s <= 1; s += 2) puff(1, W / 2 + s * L.ph * (L.portrait ? 0.62 : 1.18) + (rand() - 0.5) * 8 - cam.x * 0.8, L.base - L.ph * 0.12, (rand() - 0.5) * 60 * unit, -H * (0.42 + rand() * 0.24), 0.75 + rand() * 0.4, unit * (7 + rand() * 11), 9);
    }
  }
  function confetti(many: number) {
    if (calm) return;
    const { W, H } = L, unit = Math.min(W, H * 0.7) / 390;
    for (let i = 0; i < many; i++) {
      const side = i % 2 ? 1 : 0;
      puff((props.concept ? props.concept === "elegant" || props.concept === "dreamy" : props.style === "ballad") && i % 3 ? 3 : 2, side ? W * (0.98 + rand() * 0.06) : W * (0.02 - rand() * 0.06), L.base * (0.72 + rand() * 0.2), (side ? -1 : 1) * W * (0.25 + rand() * 0.95), -H * (0.55 + rand() * 0.95), 5 + rand() * 2.5, unit * (8 + rand() * 6), Math.floor(rand() * 5));
    }
  }
  const pop = (t: number, k: number) => { if (t - burstAt > 0.9) { burst = Math.max(burst, k); burstAt = t; } };

  /* ---------------------------------- seven -------------------------------- */
  let turns = 0;
  const behind: number[] = [], order: number[] = [];
  /** Places, light and dance of everybody, from the drawing of this part of the song. */
  function stand(f: Formation, b: number, since: number, dt: number, t: number, chorus: boolean, kill: boolean) {
    f.step(section, since, ended, t, L.portrait, calm);
    behind.length = 0; order.length = 0;
    const gap = L.xs[2] - L.W / 2, lift = L.portrait ? 0.45 : 0.32;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i], w = f.walkers[i], d = Math.max(-0.1, w.d), lane = f.lane(i), star = i === star0, up = Math.max(0, d) * lift;
      if (lane < 0) behind.push(i);
      order.push(i);
      // Smaller and higher with the distance; on a phone the three in front leave a little room too.
      const near = L.portrait ? 0.86 : 0.97, size = (near + (lane === 1 && !kill ? 0.05 : 0) * (1 - w.busy)) * (1 - d * (L.portrait ? 0.2 : 0.24));
      a.px = L.W / 2 + w.x * gap; a.py = L.base - up * L.ph; a.ps = size; a.under = up; a.strips = d > 0.5 ? 9 : 18;
      a.mid = clamp((a.px - L.W / 2) / (gap * 1.1), -1.3, 1.3);
      a.spot += ((kill && star ? 1 : 0) - a.spot) * Math.min(1, dt * 4);
      const hidden = section === "intro" && !ended ? 0.8 * (1 - soft((since - 2 - i * 0.35) / 3)) : 0, base = ended && !endGood ? 0.12 : kill && !star ? 0.42 : section === "outro" ? 0.1 : 0.03;
      a.dim += (Math.max(hidden, base + Math.max(0, d) * 0.24) - a.dim) * Math.min(1, dt * 5);
      const amp = ended ? 1 : section === "intro" ? 0.4 : section === "verse" || section === "rap" ? 0.75 : section === "pre" ? 0.85 : chorus ? 1.12 : kill ? (star ? 1.05 : 0.7) : 0.6;
      poseActor(a, i, count, b - Math.max(0, d) * 0.06, dt, props.style, section, amp * (0.86 + hype * 0.22), L.ph, end, endGood, calm, t);
      // On the way: quick steps, and the body leans to where it goes.
      if (w.busy > 0.02) { a.y -= Math.abs(Math.sin(b * Math.PI * 2)) * 0.022 * L.ph * w.busy; a.rot += clamp(w.toX - w.fromX, -1, 1) * 0.045 * w.busy; }
    }
    // The reserves fill the windows between the four at the back, half a beat of light behind them.
    for (let i = 0; i < extras.length; i++) {
      const a = extras[i], n = extras.length, half = L.portrait ? [0.74, 1.3] : [1.02, 2.12], where = n === 1 ? 0 : (i % 2 ? 1 : -1) * (n === 3 && i === 2 ? 0 : half[i >> 1]), d = 1.42, up = d * lift;
      a.px = L.W / 2 + where * gap; a.py = L.base - up * L.ph; a.ps = 1 - d * (L.portrait ? 0.2 : 0.24); a.under = up; a.strips = 8;
      a.mid = clamp(where / 1.1, -1.3, 1.3); a.dim += ((ended && !endGood ? 0.4 : kill ? 0.62 : 0.4) - a.dim) * Math.min(1, dt * 4);
      poseActor(a, i, count, b - 0.09, dt, props.style, section, (chorus ? 1.15 : 0.85) * (0.86 + hype * 0.22), L.ph, end, endGood, calm, t);
      if (frames < 8 || (frames + i * 9) % 36 === 0) lightActor(a, 0.6, 0.6, 0, a.dim, pal);
    }
    order.sort((p, q) => f.walkers[q].d - f.walkers[p].d || (f.lane(p) === 1 ? -1 : f.lane(q) === 1 ? 1 : 0));
  }
  /** Far ones first, then the platform they stand behind, then the three in front. */
  function drawSeven(f: Formation, b: number, t: number) {
    const ox = L.W / 2;
    let panel = false;
    const step = () => {
      panel = true;
      if (!riser) return;
      const z = 1 + (cam.z - 1) * 0.8, rw = (riser.width / Math.min(dpr0, 1.6)) * z, rh = (riser.height / Math.min(dpr0, 1.6)) * z;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      const px = ox - cam.x * z - rw / 2, py = L.base + cam.y - (L.portrait ? 0.47 : 0.33) * L.ph * z;
      x.drawImage(riser, px, py, rw, rh);
      // A line of light that runs with the beat.
      x.globalCompositeOperation = "lighter"; x.globalAlpha = calm ? 0.25 : 0.2 + 0.5 * Math.exp(-3 * (b - Math.floor(b)));
      x.drawImage(wash[0], px, py - rh * 0.16, rw, rh * 0.36);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    };
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    for (const a of extras) drawActor(x, a, (ox + (a.x - ox - cam.x) * cam.z) * dpr, (L.base + (a.y - L.base) * cam.z + cam.y) * dpr, cam.z * dpr, L.ph);
    for (const i of order) {
      const a = actors[i], lane = f.lane(i), far = f.walkers[i].d > 0.5;
      if (!far && !panel) step();
      const px = ox + (a.x - ox - cam.x) * cam.z, py = L.base + (a.y - L.base) * cam.z + cam.y, size = L.ph * a.s * cam.z;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lane >= 0 || a.flash > 0.02) {
        x.globalCompositeOperation = "lighter";
        const g = size * (1.5 + a.flash * 0.35);
        x.globalAlpha = (lane >= 0 ? 0.16 : 0) + a.flash * 0.62 + a.spot * 0.2;
        x.drawImage(halo[lane < 0 ? 1 : lane], px - g / 2, py - size * 0.6 - g / 2, g, g);
      }
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      drawActor(x, a, px * dpr, py * dpr, cam.z * dpr, L.ph);
      if (lane < 0) continue;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = "lighter";
      drawGlitter(x, a, glint, px, py, cam.z, L.ph, calm ? 1 : t, (0.55 + a.flash * 0.45) * (1 - a.dim));
    }
    if (!panel) step();
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  }

  /* ---------------------------------- frame -------------------------------- */
  function step(t: number, dt: number) {
    if (!ready || dead) return;
    const { W, H } = L, b = t / props.beat, since = Math.max(0, b - since0);
    hype += (hypeTo - hype) * Math.min(1, dt * 1.6);
    burst = Math.max(0, burst - dt * 2.2);
    if (ended) end = Math.min(1, end + dt / 1.4);
    camera(b, dt);

    // Formation: who steps forward.
    const chorus = section === "chorus", kill = section === "killing" && !ended;
    if (seven) stand(seven, b, since, dt, t, chorus, kill);
    else for (let i = 0; i < actors.length; i++) {
      const a = actors[i], star = i === Math.min(props.killing, count - 1);
      let fx = L.xs[i], fs = L.sizes[i], fy = L.base;
      if (ended && count > 1) fx = W / 2 + (fx - W / 2) * 0.86;
      if (chorus && count === 3 && !calm) { const front = Math.floor(since / 8) % 3; fs *= i === front ? 1.06 : 0.97; }
      if (kill && count > 1) { fs *= star ? 1.07 : 0.93; if (!star) fx += Math.sign(fx - actors[props.killing].px || 1) * L.ph * 0.06; fy += star ? 0 : -L.ph * 0.012; }
      const k = Number.isNaN(a.px) ? 1 : 1 - Math.exp(-dt * 3.2);
      if (Number.isNaN(a.px)) { a.px = fx; a.py = fy; a.ps = fs; }
      a.px += (fx - a.px) * k; a.py += (fy - a.py) * k; a.ps += (fs - a.ps) * k;
      a.spot += ((kill && star ? 1 : 0) - a.spot) * Math.min(1, dt * 4);
      const hidden = section === "intro" && !ended ? 0.86 * (1 - soft((since - 3) / 4)) : 0;
      const dim = ended && !endGood ? 0.12 : kill && !star ? 0.5 : section === "outro" ? 0.12 : section === "verse" ? 0.1 : 0.02;
      a.dim += (Math.max(hidden, dim) - a.dim) * Math.min(1, dt * 5);
      const amp = ended ? 1 : section === "intro" ? 0.35 : section === "verse" ? 0.72 : section === "pre" ? 0.85 : chorus ? 1.12 : kill ? (star ? 1.05 : 0.7) : 0.55;
      poseActor(a, i, count, b, dt, props.style, section, amp * (0.86 + hype * 0.22), L.ph, end, endGood, calm, t);
    }
    // Work is shared between frames: one paints the wall, the next one re-lights a performer.
    const wallTurn = frames % 2 === 0;
    // With seven, the three in front take turns and one of the four behind gets in every fourth time.
    if (!wallTurn && seven) { turns++; relit = turns % 4 === 3 ? behind[(turns >> 2) % behind.length] ?? 0 : seven.front()[turns % 4]; }
    else if (!wallTurn) relit = (relit + 1) % actors.length;
    for (let i = 0; i < actors.length; i++) {
      if (frames > 6 && (wallTurn || i !== relit)) continue;
      const a = actors[i], swing = calm ? 0.5 : 0.5 + 0.5 * Math.sin(b * Math.PI * 0.25 + i * 1.3);
      const level = section === "verse" || section === "outro" ? 0.62 : 0.86;
      if (seven && seven.lane(i) < 0) { lightActor(a, 0.5 + 0.3 * swing, 0.8 - 0.3 * swing, 0, a.dim + a.low * 0.22, pal); continue; }
      lightActor(a, level * (0.45 + 0.55 * swing) + a.dim * 0.4, level * (1 - 0.5 * swing) + a.dim * 0.4, chorus || ended ? 0.5 + 0.5 * (calm ? 0 : Math.sin(b * Math.PI * 0.125)) : 0, a.dim - a.spot * 0.05 + a.low * 0.22, pal);
    }

    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    const zb = 1 + (cam.z - 1) * 0.42, bx = cam.x * 0.36, ox = W / 2, oy = L.horizon, sy = cam.y * 0.35;
    const X = (v: number) => ox + (v - ox - bx) * zb, Y = (v: number) => oy + (v - oy) * zb + sy;
    const mx = W * MARGIN, my = H * MARGIN;
    x.drawImage(set.back, X(-mx), Y(-my), (W + mx * 2) * zb, (H + my * 2) * zb);

    if (show) {
      // The lamps of the painting breathe with the beat, one group after the other.
      const beatNow = calm ? 0.35 : Math.exp(-2.4 * (b - Math.floor(b))), lift = section === "chorus" || kill || ended ? 1 : 0.62;
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < set.glows.length; i += quality > 2 ? 2 : 1) {
        const [gx, gy, size, k] = set.glows[i], z = size * 2 * zb, turn = i % 4 === Math.floor(b) % 4 ? 1 : 0.35;
        x.globalAlpha = clamp((0.26 + 0.5 * beatNow * turn) * lift * (0.6 + hype * 0.6), 0, 0.9);
        x.drawImage(shineOf(k)!, X(gx) - z / 2, Y(gy) - z / 2, z, z);
      }
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    } else if (venue !== "street") {
      if (wallTurn && (quality < 2 || frames % 4 === 0)) {
        ledState.t = t; ledState.b = b; ledState.section = section; ledState.since = since; ledState.hype = hype; ledState.end = ended ? soft(end) : 0;
        const star = actors[star0];
        ledState.live = star.live; ledState.faceX = star.fx; ledState.faceY = star.fy + 0.04;
        led.draw(ledState);
      }
      const q = L.wall, wx = X(q.x), wy = Y(q.y), ww = q.w * zb, wh = q.h * zb;
      x.drawImage(led.canvas, wx, wy, ww, wh);
      // The wall lights the floor: the same picture upside down, stretched and fading.
      if (frames % 4 === 0) {
        const w = mirror.width, h = mirror.height;
        mrx.globalCompositeOperation = "copy"; mrx.setTransform(1, 0, 0, -1, 0, h);
        mrx.drawImage(led.canvas, 0, led.canvas.height * 0.3, led.canvas.width, led.canvas.height * 0.7, 0, 0, w, h);
        mrx.setTransform(1, 0, 0, 1, 0, 0); mrx.globalCompositeOperation = "destination-in"; mrx.drawImage(mirrorMask, 0, 0);
      }
      x.globalCompositeOperation = "lighter";
      x.globalAlpha = 0.42 + 0.16 * hype;
      x.drawImage(mirror, wx - ww * 0.12, Y(L.horizon), ww * 1.24, L.ph * 0.46 * zb);
      x.globalAlpha = 0.3; x.drawImage(wash[0], wx - ww * 0.35, wy - wh * 0.3, ww * 1.7, wh * 1.6);
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    } else {
      // Windows of the building dance like an equaliser.
      x.globalCompositeOperation = "lighter";
      for (let i = 0; i < set.windows.length; i++) {
        const [wx, wy, ww, wh] = set.windows[i], col = i % 3, row = 2 - Math.floor(i / 3);
        const v = calm ? 0.6 : 0.5 + 0.5 * Math.sin(b * Math.PI * (0.25 + col * 0.11) + col * 2);
        const on = clamp((v * (0.8 + hype * 1.6) * 1.6 - row * 0.55) * 1.8, 0.1, 1);
        x.globalAlpha = on * 0.62; x.fillStyle = "#ff9d4a"; x.fillRect(X(wx + ww * 0.12), Y(wy + wh * 0.1), ww * 0.76 * zb, wh * 0.8 * zb);
        x.globalAlpha = on * 0.55; x.drawImage(windowLight, X(wx - ww * 0.9), Y(wy - wh * 0.6), ww * 2.8 * zb, wh * 2.2 * zb);
      }
      for (let i = 0; i < set.lamps.length; i++) { const [px, py, s] = set.lamps[i], z = 150 * s * zb; x.globalAlpha = 0.9; x.drawImage(bulb, X(px) - z / 2, Y(py) - z / 2, z, z); }
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    }
    x.drawImage(set.mid, X(-mx), Y(-my), (W + mx * 2) * zb, (my + L.base + H * 0.04) * zb);

    paintLight(b, t);
    x.globalCompositeOperation = "lighter";
    x.globalAlpha = 1;
    // Below the performers it would only be covered by the audience.
    const lit = Math.min(1, (L.base + H * 0.05) / H);
    x.drawImage(light, 0, 0, light.width, light.height * lit, 0, 0, W, H * lit);

    // Pools of light on the floor.
    const poolY = L.base - L.ph * 0.16;
    for (let i = 0; i < actors.length; i++) {
      if (seven && seven.lane(i) < 0) continue;
      const a = actors[i], w = L.ph * (1.05 + a.spot * 0.25), px = ox + (a.x - ox - cam.x) * cam.z;
      x.globalAlpha = 0.42 + a.spot * 0.4 + a.flash * 0.3;
      x.drawImage(pools[(i + (chorus ? 1 : 0)) % 3], px - w / 2 * cam.z, L.base + (poolY - L.base) * cam.z + cam.y - w * 0.15 * cam.z, w * cam.z, w * 0.3 * cam.z);
    }
    // Lamps and fairy lights.
    for (let i = 0; i < set.heads.length; i++) {
      const h = set.heads[i], s = H * 0.022, a = aim(i, set.heads.length, b, section), px = X(h.x), py = Y(h.y);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      const c = Math.cos(a), n = Math.sin(a);
      x.setTransform(c * dpr, n * dpr, -n * dpr, c * dpr, px * dpr, py * dpr);
      x.drawImage(lamp, -s * 1.2, -s * 1.2, s * 2.4, s * 2.4);
      if (lamps[i] > 0.05) { x.globalCompositeOperation = "lighter"; x.globalAlpha = clamp(lamps[i] * 1.3, 0, 1); const g = s * (3.4 + hype); x.drawImage(lens[(i + (chorus ? Math.floor(b / 8) : 0)) % 3], -g / 2, s * 0.62 - g / 2, g, g); }
    }
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < set.bulbs.length; i += 2) {
      const tw = calm ? 0.8 : 0.62 + 0.38 * Math.sin(b * Math.PI * 0.5 + i * 1.9), z = H * (venue === "street" ? 0.03 : 0.02) * zb;
      x.globalAlpha = tw; x.drawImage(bulb, X(set.bulbs[i]) - z / 2, Y(set.bulbs[i + 1]) - z / 2, z, z);
    }

    /*
     * Performers. Whoever leads stands on top. On a phone three people are tight, so the one in the middle
     * goes behind the other two (nobody's face ends up under somebody else's hair) and comes to the front,
     * fading in, only when the camera closes in on her.
     */
    const tight = L.portrait && count === 3 && !kill;
    const lead = kill ? Math.min(props.killing, count - 1) : Math.floor(count / 2);
    if (seven) drawSeven(seven, b, t);
    else for (let pass = 0; pass < 3; pass++) for (let i = 0; i < actors.length; i++) {
      if (tight ? (i === lead) !== (pass !== 1) : pass === 2 || (i === lead) !== (pass === 1)) continue;
      if (tight && ((pass === 0 && upfront >= 1) || (pass === 2 && upfront <= 0))) continue;
      const shown = tight && pass === 2 ? upfront : 1;
      const a = actors[i], px = ox + (a.x - ox - cam.x) * cam.z, py = L.base + (a.y - L.base) * cam.z + cam.y;
      const size = L.ph * a.s * cam.z;
      // Light behind them: always a little, much more on a hit.
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalCompositeOperation = "lighter";
      const g = size * (1.5 + a.flash * 0.35);
      x.globalAlpha = (0.16 + a.flash * 0.62 + a.spot * 0.2) * shown;
      x.drawImage(halo[count === 3 ? i : lane(i)], px - g / 2, py - size * 0.6 - g / 2, g, g);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = shown;
      drawActor(x, a, px * dpr, py * dpr, cam.z * dpr, L.ph);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalCompositeOperation = "lighter";
      drawGlitter(x, a, glint, px, py, cam.z, L.ph, calm ? 1 : t, (0.55 + a.flash * 0.45) * (1 - a.dim) * shown);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    }
    // The same light once more over everybody, very low: they stand inside it, not in front of it.
    if (quality < 2) {
      x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.17;
      x.drawImage(light, 0, 0, light.width, light.height * lit, 0, 0, W, H * lit);
    }
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;

    // Edge of the stage, then the air, then the people.
    const fh = set.front.height / (set.front.width / (W + mx * 2));
    x.drawImage(set.front, ox + (-mx - ox - cam.x * 0.9) * (1 + (cam.z - 1) * 0.6), L.base - H * 0.1 + cam.y * 0.6, (W + mx * 2) * (1 + (cam.z - 1) * 0.6), fh);
    if (burst > 0.01) { x.globalCompositeOperation = "lighter"; x.globalAlpha = burst * (calm ? 0.12 : 0.34); x.drawImage(wash[1], -W * 0.4, -H * 0.35, W * 1.8, H * 1.4); x.globalAlpha = burst * (calm ? 0.1 : 0.3); x.drawImage(wash[0], -W * 0.4, -H * 0.35, W * 1.8, H * 1.4); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
    crowd.draw(x, b, hype, cam.x * 0.25, calm, quality > 2);
    particles(dt, b);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.drawImage(set.shade, 0, 0, W, H);
    frames++;
  }
  const lane = (i: number) => { const l = props.laneOf.indexOf(i); return l < 0 ? 1 : l; };

  /* ----------------------------------- loop ---------------------------------- */
  let raf = 0, last = 0, paused = false, resizeAt = 0, skip = false;
  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    if (STAGE_LAB.manual || x.isContextLost?.()) return;
    // On the lowest level the show moves at half the rate, and the notes keep every frame for themselves.
    if (quality > 2 && !STAGE_LAB.lockQuality && (skip = !skip)) return;
    const ms = last ? now - last : 16.7; last = now;
    if (resizeAt && now > resizeAt) { resizeAt = 0; if (ready) build(); }
    if (paused && frames > 8) return;
    const t0 = performance.now();
    step(props.time(), Math.min(0.05, ms / 1000));
    if (STAGE_LAB.times && ready) STAGE_LAB.times.push(ms, performance.now() - t0);
    // Automatic quality: one second of slow frames drops a level, two if they are very slow. It never comes
    // back during a song, so the picture does not change its mind.
    if (ready && frames > 24 && !STAGE_LAB.lockQuality) {
      avg += (Math.min(ms, 250) - avg) * 0.08;
      slow = avg > 23 ? slow + Math.min(ms, 250) : Math.max(0, slow - ms * 2);
      if (slow > 1000 && quality < 3) { quality = Math.min(3, quality + (avg > 45 ? 2 : 1)); settled = quality; slow = 0; avg = 17; measure(); }
    }
  }

  const api: StageSceneHandle & { start: () => void; destroy: () => void; resize: () => void; setPaused: (v: boolean) => void; point: () => ShowPoint } = {
    point: () => ({ section, since: since0, hype: hypeTo, ended, good: endGood, end, quality }),
    hit(l: Lane, j: Judgement, combo: number) {
      const i = Math.min(seven ? seven.front()[l] : props.laneOf[l] ?? l, count - 1), a = actors[i];
      if (!a || ended) return;
      react(a, j, calm);
      if (j === "miss" || calm || !ready) return;
      const n = (j === "perfect" ? 9 : 4) + (combo >= 30 ? 4 : 0), unit = Math.min(L.W, L.H * 0.7) / 390;
      const px = L.W / 2 + (a.x - L.W / 2 - cam.x) * cam.z, py = L.base + cam.y - L.ph * a.s * cam.z * 0.42;
      for (let k = 0; k < (quality > 1 ? n >> 1 : n); k++) {
        const an = -Math.PI / 2 + (rand() - 0.5) * 2.6, v = L.H * (0.18 + rand() * 0.3), side = Math.sign(Math.cos(an)) || 1;
        puff(1, px + side * L.ph * 0.26 * cam.z, py + (rand() - 0.5) * L.ph * 0.3, Math.cos(an) * v, Math.sin(an) * v, 0.45 + rand() * 0.4, unit * (9 + rand() * 15), rand() < 0.3 ? 9 : l);
      }
    },
    setHype(level: number) { hypeTo = clamp(level, 0, 1); },
    setSection(next: SectionId) {
      if (next === section) return;
      const before = section, t = props.time();
      section = next; since0 = Math.round((t / props.beat) * 4) / 4; sectionDone = 0;
      if (!ready) return;
      if (next === "chorus") pop(t, 1);
      if (next === "killing") pop(t, 0.6);
      if (next === "outro" && (before === "chorus" || before === "killing") && hypeTo > 0.45) { pop(t, 1); confetti(L.portrait ? 90 : 150); }
    },
    finale(good: boolean) {
      if (ended) return;
      ended = true; endGood = good;
      if (!ready) return;
      pop(props.time(), good ? 1 : 0.4);
      if (good) confetti(L.portrait ? 110 : 190);
    },
    start() {
      void load();
      raf = requestAnimationFrame(loop);
      STAGE_LAB.step = step;
    },
    resize() { if (!ready || target.clientWidth !== L.W || target.clientHeight !== L.H) resizeAt = performance.now() + 160; },
    setPaused(v: boolean) { paused = v; },
    destroy() {
      dead = true; ready = false; cancelAnimationFrame(raf);
      clearShelf(mine); clearShelf(place); riser = null;
      if (STAGE_LAB.step === step) STAGE_LAB.step = null;
    },
  };
  return api;
}
