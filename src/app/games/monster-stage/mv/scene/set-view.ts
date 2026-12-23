import type { Concept } from "../../debut.ts";
import type { Expression } from "../../expressions.ts";
import type { Camera, MvSet } from "../../mv.ts";
import type { SongStyle } from "../../stage/contract.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { clearShelf, glow, loadImage, shelve, type Shelf, type Sprite } from "../../stage/scene/sprites.ts";
import { danceAt, drawBody, turned } from "./dancer.ts";
import { behind, buildKit, front, type Air, type Kit } from "./front.ts";
import { clamp, ease, FILM_LOOK, hash, lerp, loop, out3, SET_LIGHT, TAU } from "./look.ts";
import { compose, dress, loadRaw, stamp, type Figure, type Raw } from "./people.ts";
import { buildPlace, drawPlace, setSrc, type Scenery, type View } from "./places.ts";

/**
 * The set of the video before it is a video: the film studio with the chosen place on its big paper wall, the chosen people
 * in front of it and the camera on its rails (`stage`), and what the camera sees while a take is filmed (`take`). Unlike the
 * film, this one has a memory: a new place rolls down, new people walk in.
 */
export type SetPerson = { id: string; face: number };
export type SetScene = {
  set: MvSet | null; people: SetPerson[]; camera: Camera | null; mode: "stage" | "take";
  /** Middle of the picture on the window (parts of the picture), for the screens where a panel covers a side. */
  look?: [number, number];
};
export type SetView = { show: (s: SetScene) => void; /** The face of whoever is in front of the camera (take). */ face: (e: Expression) => void; draw: (t: number) => void; resize: (w: number, h: number) => void; destroy: () => void };

const PW = 1344, PH = 768;
/** The paper wall of the studio: corners of the picture. */
const WALL = [[522, 199], [1130, 180], [1132, 523], [522, 525]] as const;
const LAMPS = [[212, 78, 150], [328, 214, 92], [434, 270, 64], [530, 312, 46], [1138, 326, 44], [1222, 280, 64]] as const;
/** The two small screens with writing on them: they show the set instead. */
const SCREENS = [[[534, 412], [591, 418], [588, 461], [531, 455]], [[540, 471], [595, 473], [594, 513], [538, 511]]] as const;
/** What stands in front of the paper wall in the picture: two lamps and the cart with the screens. */
const BEFORE = [[[498, 300], [510, 274], [540, 268], [560, 280], [556, 320], [538, 350], [514, 356], [500, 344]], [[1116, 292], [1130, 284], [1160, 296], [1176, 330], [1160, 368], [1140, 364], [1122, 332]], [[526, 402], [597, 412], [596, 463], [570, 464], [570, 468], [600, 470], [598, 516], [574, 516], [574, 524], [526, 526]]] as const;
const MID = 826;
/** Feet and size of 1, 2, 3 and 7 people on the floor of the studio. */
const SPOTS: Record<number, [x: number, y: number, u: number][]> = {
  1: [[0, 668, 32]], 2: [[-78, 664, 31], [82, 652, 30]], 3: [[0, 676, 31], [-136, 652, 28.500], [138, 652, 28.500]],
  7: [[0, 690, 27.500], [-118, 678, 26], [118, 678, 26], [-60, 640, 23], [60, 640, 23], [-196, 646, 23], [196, 646, 23]],
};

export function createSetView(view: HTMLCanvasElement, { concept, style, reduced = false }: { concept: Concept; style: SongStyle; reduced?: boolean }): SetView {
  const x = view.getContext("2d", { alpha: false })!, film = FILM_LOOK[concept], beat = style === "ballad" ? 0.72 : style === "dance" ? 0.5 : 0.6;
  const raws = new Map<number, Promise<Raw | null>>(), shelf: Shelf = new Set(), scenes = new Map<MvSet, Scenery>(), kits = new Map<MvSet, Kit>();
  type Cast = { person: SetPerson; f: Figure | null; from: number };
  let W = view.width || 800, H = view.height || 500, gone = false, room: HTMLImageElement | null = null, now: SetScene = { set: null, people: [], camera: null, mode: "stage" }, cast: Cast[] = [], before: MvSet | null = null, rolled = -9, clock = 0, look: Expression = "normal", turn = 0, lamp: Sprite | null = null, spill: Sprite | null = null, spillOf = "";
  const own = <T,>(make: () => T): T => { const done = shelve(shelf); try { return make(); } finally { done(); } };
  void loadImage(setSrc("soundstage")).then((i) => { room = i; });
  own(() => { lamp = glow("#ffe0b0", 128, 0.12); });

  const place = async (set: MvSet) => {
    if (scenes.has(set)) return;
    const made = await buildPlace(set, concept, 1, () => gone);
    if (!made || gone) return;
    for (const c of [made.far, made.soft, ...made.near.map((n) => n.img), ...made.bokeh.map((b) => b.img)]) shelf.add(c);
    if (!kits.has(set)) kits.set(set, own(() => buildKit(set)));
    scenes.set(set, made);
    // Two places at most: the one on the wall, and the one that is leaving.
    for (const [k, s] of scenes) if (scenes.size > 2 && k !== now.set && k !== before) { for (const c of [s.far, s.soft, ...s.near.map((n) => n.img), ...s.bokeh.map((b) => b.img)]) { c.width = 0; shelf.delete(c); } scenes.delete(k); }
  };

  function show(s: SetScene) {
    const relight = s.set !== now.set || s.mode !== now.mode, mine = ++turn;
    if (s.set !== now.set) { before = now.set; rolled = clock; }
    const had = new Map(cast.map((c) => [c.person.id, c]));
    now = s;
    const light = SET_LIGHT[s.set ?? "clouds"];
    cast = s.people.map((person, i) => { const c = had.get(person.id); return { person, f: c?.f ?? null, from: c ? c.from : clock + i * 0.07 }; });
    const stale = relight ? [...cast] : cast.filter((c) => !c.f);
    if (s.set) void place(s.set);
    void (async () => {
      for (const c of stale) {
        if (!raws.has(c.person.face)) raws.set(c.person.face, loadRaw(c.person.face, concept, ["happy", "excited", "tired", "sad"]));
        const raw = await raws.get(c.person.face);
        if (gone || mine !== turn) return;
        const old = c.f;
        if (raw) c.f = own(() => dress(raw, light, film, s.mode === "take" ? 1 : 0.44));
        if (old) for (const p of [old.body, old.rim, old.work, ...Object.values(old.eyes).map((e) => e!.img), ...Object.values(old.mouths).map((e) => e!.img)]) { p.width = 0; shelf.delete(p); }
        await new Promise((r) => { setTimeout(r, 0); });
      }
    })();
  }

  const quad = (q: readonly (readonly number[])[]) => { x.beginPath(); q.forEach(([a, b], i) => { if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.closePath(); };
  /** The place on the paper wall, cut to `k` of its height from the top. */
  function wall(set: MvSet, k: number, slide: number, zoom: number, t: number) {
    const s = scenes.get(set);
    if (!s) return false;
    x.save(); quad([WALL[0], WALL[1], [lerp(WALL[1][0], WALL[2][0], k), lerp(WALL[1][1], WALL[2][1], k)], [lerp(WALL[0][0], WALL[3][0], k), lerp(WALL[0][1], WALL[3][1], k)]]); x.clip();
    x.transform(1, -0.02, 0, 1, 0, 14);
    // Crop of the place: a little bigger than the wall, so it can slide.
    const w = 612 * 1.12 * zoom, h = (w * PH) / PW, cx = MID + slide * 26, top = 190 - (h - 345) * s.spec.floor * 0.85;
    x.drawImage(s.far, cx - w / 2, top + (k - 1) * 345, w, h);
    x.globalCompositeOperation = "lighter"; const kit = kits.get(set)!;
    for (const [i, [lx, ly]] of s.spec.lamps.entries()) { const px = cx - w / 2 + (lx / 700) * w, py = top + (ly / 400) * h, z = 130 + 24 * Math.sin(t * 1.4 + i * 2); x.globalAlpha = 0.5; x.drawImage(kit.glow, px - z / 2, py - z / 2, z, z); }
    x.restore();
    return true;
  }

  /** The camera of the studio, from behind: it looks at the people. `a`: how much it turns. */
  function rig(px: number, py: number, s: number, a: number, set: MvSet | null, t: number) {
    const ink = "#120a24";
    x.save(); x.translate(px, py); x.scale(s, s); x.lineJoin = "round"; x.lineCap = "round"; x.strokeStyle = ink; x.lineWidth = 5;
    const box = (l: number, u: number, w: number, h: number, r: number, c: string) => { x.beginPath(); x.roundRect(l, u, w, h, r); x.fillStyle = c; x.fill(); x.stroke(); };
    x.globalAlpha = 0.4; x.fillStyle = ink; x.beginPath(); x.ellipse(0, 6, 92, 16, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
    for (const q of [-1, 1]) { x.beginPath(); x.arc(q * 54, -6, 15, 0, TAU); x.fillStyle = "#2b1c4a"; x.fill(); x.stroke(); x.beginPath(); x.arc(q * 54, -6, 5, 0, TAU); x.fillStyle = "#b9a6e6"; x.fill(); }
    box(-72, -30, 144, 20, 7, "#5a3f92"); box(-14, -84, 28, 58, 5, "#3b2870");
    x.translate(0, -118); x.transform(1, a * 0.1, a * 0.12, 1, 0, 0);
    // Lens hood on the far side, body, magazine, screen.
    box(-24 + a * 34, -34, 48, 40, 5, "#1b1038"); box(-40, -38, 80, 72, 9, "#38266c"); box(-30, -72, 26, 38, 13, "#4a3488"); box(2, -72, 26, 38, 13, "#4a3488");
    x.strokeStyle = ink; x.beginPath(); x.moveTo(40, 14); x.lineTo(70, 34); x.stroke(); x.strokeStyle = "#b9a6e6"; x.lineWidth = 2; x.beginPath(); x.moveTo(40, 14); x.lineTo(70, 34); x.stroke(); x.strokeStyle = ink; x.lineWidth = 4;
    box(-29, -26, 58, 38, 4, set ? SET_LIGHT[set].ink : "#1a1230");
    const s0 = set ? scenes.get(set) : null;
    if (s0) { x.save(); x.beginPath(); x.roundRect(-27, -24, 54, 34, 3); x.clip(); x.drawImage(s0.far, -31, -27, 62, 36); x.fillStyle = rgba(SET_LIGHT[set!].low, 0.9); const n = Math.min(7, cast.length); for (let i = 0; i < n; i++) { const w = n > 3 ? 7 : 12, hx = (i - (n - 1) / 2) * w; x.beginPath(); x.arc(hx, -8, w * 0.3, 0, TAU); x.rect(hx - w * 0.36, -5, w * 0.72, 18); x.fill(); } x.restore(); }
    x.fillStyle = "#ff3b4e"; x.globalAlpha = reduced ? 1 : 0.55 + 0.45 * Math.sin(t * 4); x.beginPath(); x.arc(31, -32, 5, 0, TAU); x.fill();
    x.restore();
  }
  const rail = (path: (o: number) => void) => {
    // Sleepers are the dashes of a wide line; the two irons go over them.
    x.save(); x.lineCap = "butt"; x.strokeStyle = "#1a0f30"; x.lineWidth = 36; x.setLineDash([7, 17]); x.beginPath(); path(0); x.stroke(); x.setLineDash([]);
    for (const o of [-13, 13]) { x.lineWidth = 7; x.strokeStyle = "#1a0f30"; x.beginPath(); path(o); x.stroke(); x.lineWidth = 3; x.strokeStyle = "#ffd98a"; x.beginPath(); path(o); x.stroke(); }
    x.restore();
  };

  function stage(t: number) {
    // The picture covers the window; `look` says which part of it stays in the middle.
    const [lx, ly] = now.look ?? [MID / PW, 0.56], s = Math.max(W / PW, H / PH) * 1.02, pw = PW * s, ph = PH * s, breath = reduced ? 0 : Math.sin(t * 0.35) * 4 * s;
    const ox = clamp(W / 2 - lx * pw + breath, W - pw, 0), oy = clamp(H / 2 - ly * ph, H - ph, 0), set = now.set, light = SET_LIGHT[set ?? "clouds"];
    x.setTransform(s, 0, 0, s, ox, oy);
    if (room) x.drawImage(room, 0, 0, PW, PH); else { x.fillStyle = "#3b2566"; x.fillRect(0, 0, PW, PH); }
    const go = reduced ? 0 : Math.sin(t * 0.62), camera = now.camera, slide = camera === "track" ? go : camera === "orbit" ? -go * 0.8 : 0, zoom = camera === "push" ? 1.03 + go * 0.03 : 1;
    // A new place rolls down over the last one.
    const k = set && scenes.has(set) ? (reduced ? 1 : out3((t - rolled) / 0.75)) : 0;
    if (set && !scenes.has(set)) rolled = t;
    if (before && k < 1) wall(before, 1, 0, 1, t);
    if (set && k > 0) {
      wall(set, k, slide, zoom, t);
      if (k < 1) { const y0 = lerp(WALL[0][1], WALL[3][1], k), y1 = lerp(WALL[1][1], WALL[2][1], k); x.lineCap = "round"; x.strokeStyle = "#120a24"; x.lineWidth = 22; x.beginPath(); x.moveTo(516, y0); x.lineTo(1138, y1); x.stroke(); x.strokeStyle = "#d9c6ff"; x.lineWidth = 13; x.stroke(); }
      if (spillOf !== set) { spillOf = set; spill = own(() => glow(light.glow, 128, 0.1)); }
    }
    if (room && k + (before ? 1 : 0) > 0) for (const q of BEFORE) { x.save(); quad(q); x.clip(); x.drawImage(room, 0, 0, PW, PH); x.restore(); }
    // The light of the lamps, and what the wall gives back to the floor.
    x.globalCompositeOperation = "lighter";
    if (lamp) for (const [i, [a, b, r]] of LAMPS.entries()) { const z = r * 3.4; x.globalAlpha = (set ? 0.42 : 0.26) + (reduced ? 0 : 0.05 * Math.sin(t * 2.1 + i)); x.drawImage(lamp, a - z / 2, b - z / 2, z, z); }
    if (spill && set) { x.globalAlpha = 0.6 * k; x.drawImage(spill, MID - 400, 500, 800, 260); x.globalAlpha = 0.3 * k; x.drawImage(spill, MID - 460, 90, 920, 560); }
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    for (const q of SCREENS) { const s0 = set ? scenes.get(set) : null; x.save(); quad(q); x.fillStyle = "#1a1230"; x.fill(); x.clip(); if (s0) x.drawImage(s0.far, q[3][0] - 6, q[0][1] - 1, 74, 46); else { x.fillStyle = "#7a5fc0"; for (let i = 0; i < 6; i++) { const h = 8 + 22 * (reduced ? 0.5 : Math.abs(Math.sin(t * 3 + i))); x.fillRect(q[0][0] + 6 + i * 8, q[3][1] - h - 2, 5, h); } } x.restore(); }

    // Rails first, then people from the back to the front, then the camera.
    if (camera === "push") rail((o) => { x.moveTo(520 + o * 1.5, 800 - o * 0.4); x.lineTo(700 + o * 0.7, 664 - o * 0.2); });
    else if (camera === "track") rail((o) => { x.moveTo(430, 736 + o * 0.55); x.lineTo(1230, 736 + o * 0.55); });
    else if (camera === "orbit") rail((o) => { x.ellipse(MID, 650, 336 + o, 92 + o * 0.45, 0, Math.PI * 0.97, Math.PI * 0.03, true); });
    const spots = SPOTS[cast.length] ?? SPOTS[7], b = t / beat;
    for (const { c, i } of cast.map((c, i) => ({ c, i })).sort((p, q) => spots[p.i][1] - spots[q.i][1])) {
      if (!c.f) { if (c.from < t) c.from = t; continue; }
      const [dx, y, u] = spots[i], id = hash(c.person.face, 3) * 97 | 0, inK = reduced ? 1 : ease((t - c.from) / 0.45), px = MID + dx + (1 - inK) * (dx < 0 ? -150 : 150);
      if (inK <= 0) continue;
      const dance = danceAt(style, reduced ? 0 : b, i * 0.08, 0.7, id), blink = !reduced && loop(t + hash(id) * 3, 3.1) < 0.14;
      if (reduced) dance.spin = 0;
      compose(c.f, blink ? "tired" : i % 3 === 1 ? "happy" : "normal", i % 2 ? "happy" : "excited", 0.8, true, turned(dance.spin));
      x.save(); x.globalAlpha = 0.45 * inK; x.fillStyle = "#1a0d33"; x.beginPath(); x.ellipse(px, y, u * 2.2, u * 0.45, 0, 0, TAU); x.fill(); x.globalAlpha = inK;
      drawBody(x, c.f, { concept, light, night: 0.1, line: 1.5 / s }, px, y, u, dance, t, id, reduced ? 0.2 : 1);
      x.restore();
      // The one the camera looks for in the take.
      if (i === 0 && cast.length > 1) { const hy = y - u * 13.4 + (reduced ? 0 : Math.sin(t * 3) * 3); x.fillStyle = "#ffe27a"; x.strokeStyle = "#120a24"; x.lineWidth = 4; x.lineJoin = "round"; x.beginPath(); x.moveTo(px - 12, hy - 16); x.lineTo(px + 12, hy - 16); x.lineTo(px, hy); x.closePath(); x.stroke(); x.fill(); }
    }
    if (camera) {
      const q = go * 0.5 + 0.5;
      if (camera === "push") rig(lerp(540, 676, q), lerp(786, 684, q), lerp(1.02, 0.66, q), 0.5, set, t);
      else if (camera === "track") rig(lerp(520, 1132, q), 742, 0.86, clamp((MID - lerp(520, 1132, q)) / 220, -1, 1), set, t);
      else { const a = Math.PI * lerp(0.9, 0.1, q), px = MID + Math.cos(a) * 336, py = 650 + Math.sin(a) * 92; rig(px, py + 4, 0.72 + Math.sin(a) * 0.16, clamp((MID - px) / 220, -1, 1), set, t); }
    }
    // The room is dark around the set.
    x.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** What the camera sees: her, close, with the others behind. */
  function take(t: number) {
    const set = now.set, scenery = set ? scenes.get(set) : null, kit = set ? kits.get(set) : null, light = SET_LIGHT[set ?? "clouds"], camera = now.camera, U = Math.min(W, H * 0.9), tall = H > W;
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (!scenery || !kit) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, light.ink); g.addColorStop(1, mix(light.low, light.ink, 0.4)); x.fillStyle = g; x.fillRect(0, 0, W, H); return; }
    const go = reduced ? 0 : Math.sin(t * 0.42), b = t / beat, pulse = reduced ? 0.3 : Math.exp(-4 * (b - Math.floor(b))), slide = camera === "track" ? go * 0.12 : camera === "orbit" ? go * 0.07 : 0, close = camera === "push" ? 1 + (go * 0.5 + 0.5) * 0.09 : 1;
    const v: View = { zoom: 1.24 + (close - 1) * 1.4, x: slide * 0.8, y: -0.02, roll: camera === "orbit" ? -go * 0.035 : go * 0.004 };
    x.imageSmoothingQuality = "low";
    drawPlace(x, scenery, v, W, H, 0.85, 0.5, pulse, t);
    const air: Air = { W, H, t, b, pulse, view: v, place: scenery, slide, close, level: 1, energy: 2, calm: reduced, near: true, crowd: false };
    behind(x, kit, air);
    const spots: [number, number, number, number][] = [[0.5, tall ? 0.36 : 0.42, tall ? 0.21 : 0.17, 0], [0.19, tall ? 0.27 : 0.37, 0.115, 1], [0.81, tall ? 0.27 : 0.37, 0.115, 1]];
    for (const i of [2, 1, 0]) {
      const c = cast[i];
      if (!c?.f) continue;
      const [px, py, u, far] = spots[i], id = hash(c.person.face, 3) * 97 | 0, blink = loop(t + hash(id) * 3, 3.4) < 0.13, face: Expression = i ? "happy" : look;
      compose(c.f, i && blink ? "tired" : face, face, 0.85, false);
      x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.34; const z = u * U * 7; x.drawImage(kit.glow, px * W - z / 2, py * H - z / 2, z, z); x.restore();
      x.save(); x.imageSmoothingQuality = "high";
      stamp(x, c.f, { x: px * W + (camera === "orbit" ? go * W * (far ? -0.03 : 0.018) : 0) - slide * W * (far ? 0.3 : 0.12), y: py * H + (reduced ? 0 : Math.sin(t * 1.3 + i) * U * 0.004), u: u * U * (1 + (close - 1) * (far ? 0.6 : 1)), rot: reduced ? 0 : Math.sin(t * 0.9 + i * 2) * 0.012, flip: i === 1, sx: 1, sy: 1, sway: reduced ? 0 : Math.sin(t * 1.1 + i) * 0.014, tilt: reduced ? 0 : Math.sin(t * 0.8 + i * 1.4) * 0.03, nod: 0, wind: reduced ? 0.001 : 0.006, time: t }, H, 20);
      if (far) { x.setTransform(1, 0, 0, 1, 0, 0); }
      x.restore();
    }
    front(x, kit, air);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  }

  return {
    show, face: (e) => { look = e; },
    draw: (t) => { if (gone) return; clock = t; x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; if (now.mode === "take") take(t); else stage(t); },
    resize: (w, h) => { const k = Math.min(1, Math.sqrt(1.3e6 / Math.max(1, w * h))); W = Math.max(2, Math.round(w * k)); H = Math.max(2, Math.round(h * k)); if (view.width !== W || view.height !== H) { view.width = W; view.height = H; } },
    destroy: () => { gone = true; clearShelf(shelf); scenes.clear(); kits.clear(); raws.clear(); cast = []; },
  };
}
