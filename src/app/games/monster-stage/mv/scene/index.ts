import type { Locale } from "@/lib/i18n/config";

import { getMvCopy } from "../../content/mv-copy.ts";
import type { Expression } from "../../expressions.ts";
import { FACE_BOX } from "../../face-box.ts";
import { HAND_FAMILY } from "../../memories/hand.ts";
import { mix, rgba } from "../../stage/scene/palette.ts";
import { canvas, clearShelf, glow, seeded, shelve, type Shelf, type Sprite } from "../../stage/scene/sprites.ts";
import type { CreateMvPainter, Film, FilmPerson, MvPainter } from "../contract.ts";
import { buildCards, drawCard, type CardKit } from "./cards.ts";
import { danceAt, drawBody, turned } from "./dancer.ts";
import { behind, buildKit, front, type Air, type Kit } from "./front.ts";
import { clamp, ease, FILM_LOOK, hash, lerp, loop, out3, SET_LIGHT, TAU } from "./look.ts";
import { compose, dress, faceNow, loadRaw, stamp, type Figure } from "./people.ts";
import { buildPlace, drawPlace, type Scenery } from "./places.ts";
import { lensAt, planShots, spotOf, type Plan } from "./shots.ts";
import { drawCredits, drawLine, drawTitle, fontsNow, loadFonts, type CreditWords, type Fonts } from "./words.ts";

/**
 * The music video: one moment of a Film painted on a canvas. Everything on the picture is a function of the time, so it can
 * be paused, dragged and recorded. The heavy work (light on the people, depth of the places) is done once, before `ready`.
 *
 *   look.ts    light of the places and film of the concepts      shots.ts   who stands where, and the lens
 *   places.ts  the eight places, cut in depth                    front.ts   light, air and what passes near the lens
 *   people.ts  the members: light, eyes, mouth, bend             dancer.ts  the whole body in the wide shots
 *   cards.ts   graphic pictures of each concept                  words.ts   words of the song, title and credits
 */
const breathe = () => new Promise<void>((done) => { setTimeout(done, 0); });
const LEVEL = { simple: 0, full: 1, grand: 2 } as const;

/** `quality`: 2 (or nothing) everything; 1 less in front of the lens; 0 thumbs and slow devices. */
export const createMvPainter = (view: HTMLCanvasElement, film: Film, options: { reduced?: boolean; quality?: 0 | 1 | 2; words?: CreditWords } = {}): MvPainter => {
  const calm = options.reduced ?? false, quality = options.quality ?? 2, x = view.getContext("2d", { alpha: false })!, p = FILM_LOOK[film.concept], beat = film.song.beat, level = LEVEL[film.budget];
  const shelf: Shelf = new Set(), places = new Map<string, Scenery>(), kits = new Map<string, Kit>(), figures = new Map<string, Figure>();
  /** Never more pixels than this: on a phone nobody sees them, and each one costs. */
  let most = quality === 0 ? 4e5 : quality === 1 ? 9e5 : 1.45e6, asked: [number, number] = [0, 0], slow = 0, seen = { t: -1, at: 0 };
  let W = view.width || 1280, H = view.height || 720, plans: Plan[] = [], gone = false, set = false, lettered = false, cards: CardKit | null = null, fonts: Fonts = fontsNow();
  let vignette: Sprite | null = null, grain: CanvasPattern | null = null, dots: Sprite | null = null, leaks: Sprite[] = [], halo: Sprite | null = null, sized = "";
  const names = [...new Map(film.shots.flatMap((s) => s.people).map((q) => [q.id, q.name])).values()];
  const own = <T,>(make: () => T): T => { const done = shelve(shelf); try { return make(); } finally { done(); } };

  /** What depends on the size of the window. */
  const fit = () => {
    const tall = H > W, key = `${tall}|${Math.round((W / H) * 20)}`;
    if (key === sized) return;
    sized = key; plans = planShots(film, tall);
    own(() => {
      const w = tall ? 180 : 320, h = Math.round((w * H) / W), [v, q] = canvas(w, h), g = q.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.32, w / 2, h / 2, Math.hypot(w, h) * 0.56);
      g.addColorStop(0, rgba(p.edge, 0)); g.addColorStop(0.55, rgba(p.edge, p.vignette * 0.25)); g.addColorStop(1, rgba(p.edge, p.vignette)); q.fillStyle = g; q.fillRect(0, 0, w, h);
      // The foot of the picture is darker: the words are written there.
      const f = q.createLinearGradient(0, h * 0.62, 0, h); f.addColorStop(0, rgba(p.edge, 0)); f.addColorStop(1, rgba(p.edge, 0.5)); q.fillStyle = f; q.fillRect(0, h * 0.6, w, h);
      vignette = v;
      if (film.concept === "rebel" || film.concept === "colorful") {
        // Printed dots that grow towards two corners.
        const [d, o] = canvas(tall ? 360 : 640, tall ? 640 : 360), step = 11; o.fillStyle = film.concept === "rebel" ? "rgba(8,2,5,0.85)" : "rgba(255,255,255,0.5)";
        for (let j = 0; j * step < d.height + step; j++) for (let i = 0; i * step < d.width + step; i++) { const px = i * step + (j % 2 ? step / 2 : 0), py = j * step, k = Math.max(1 - Math.hypot(px / d.width, 1 - py / d.height) * 2.5, 1 - Math.hypot(1 - px / d.width, py / d.height) * 2.5); if (k > 0) { o.beginPath(); o.arc(px, py, k * step * 0.68, 0, TAU); o.fill(); } }
        dots = d;
      }
    });
  };

  const build = async () => {
    const size = quality === 0 ? 0.5 : 1;
    // The letters come first: a title in the wrong handwriting never shows.
    const letters = loadFonts(fonts.display, ...(film.concept === "dreamy" ? [HAND_FAMILY] : [])).then(() => { fonts = fontsNow(HAND_FAMILY); lettered = true; });
    own(() => {
      const [g, q] = canvas(160, 160), d = q.createImageData(160, 160), r = seeded(9);
      for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; }
      q.putImageData(d, 0, 0); grain = x.createPattern(g, "repeat");
      leaks = p.leaks.map((c) => glow(c, 128, 0.1)); halo = glow(mix(p.light, "#ffffff", 0.3), 128, 0.1); cards = buildCards(film.concept);
    });
    // Who is in each place, how close, and with which faces.
    type Need = { person: FilmPerson; k: number };
    const sets = [...new Set(film.shots.map((s) => s.set))], needs = new Map<string, Need>(), faces = new Map<number, Set<Expression>>();
    for (const tall of [false, true]) for (const plan of planShots(film, tall)) for (const m of plan.marks) {
      const key = `${plan.shot.set}|${m.person.id}`, [, fy, chin] = FACE_BOX[m.person.face] ?? FACE_BOX[0], k = (m.u * 760 * size * (plan.mode === "body" ? 1.25 : 1.1)) / (chin - fy), before = needs.get(key);
      needs.set(key, { person: m.person, k: Math.max(k, before?.k ?? 0) });
      const list = faces.get(m.person.face) ?? new Set<Expression>(); list.add(m.person.expression); faces.set(m.person.face, list);
    }
    const raws = new Map(await Promise.all([...faces].map(async ([face, list]) => [face, await loadRaw(face, film.concept, [...list])] as const)));
    if (gone) return;
    for (const name of sets) {
      const kit = own(() => buildKit(name)); kits.set(name, kit);
      // `buildPlace` waits for its picture: its canvases are put on the shelf by hand.
      const made = await buildPlace(name, film.concept, quality === 0 ? 0.4 : 1, () => gone);
      if (made) { for (const c of [made.far, made.soft, ...made.near.map((n) => n.img), ...made.bokeh.map((b) => b.img)]) shelf.add(c); places.set(name, made); }
      if (gone) { clearShelf(shelf); return; }
      for (const [key, need] of needs) {
        if (!key.startsWith(`${name}|`)) continue;
        const raw = raws.get(need.person.face);
        if (raw) figures.set(key, own(() => dress(raw, SET_LIGHT[name], p, clamp(need.k, 0.18, 1))));
        await breathe();
        if (gone) { clearShelf(shelf); return; }
      }
    }
    await letters; set = !gone;
  };

  const voiceAt = (person: FilmPerson, t: number) => person.sings && film.lines.some((l) => t >= l.start && t < l.end);

  /** One shot at a moment. `t` may be a little out of it, for the transitions. */
  function drawShot(plan: Plan, t: number) {
    const { shot, mode } = plan, scenery = places.get(shot.set), kit = kits.get(shot.set), light = SET_LIGHT[shot.set];
    if (!scenery || !kit) { x.fillStyle = p.ink; x.fillRect(0, 0, W, H); return; }
    const tall = H > W, U = Math.min(W, H), k = clamp((t - shot.start) / Math.max(0.1, shot.end - shot.start), -0.1, 1.1), b = t / beat, pulse = calm ? 0.35 : Math.exp(-4.2 * (b - Math.floor(b))), loud = shot.energy / 3;
    const lens = lensAt(plan, k, t, b, tall, calm, film.concept === "rebel" ? 1.6 : film.concept === "retro" ? 1 : 0.35), body = mode === "body", near = mode === "face" || mode === "tilt" || mode === "card" || mode === "band";
    const air: Air = { W, H, t, b, pulse, view: lens.view, place: scenery, slide: lens.slide, close: lens.close, level: quality === 0 ? 0 : level, energy: shot.energy, calm, near, crowd: shot.people.length > 3 && !near };
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.imageSmoothingQuality = "low";
    if (mode === "card" && cards) drawCard(x, cards, film.concept, W, H, calm ? 0.5 + plan.n : b, pulse, plan.n);
    else {
      // Focus: the place is sharp in the wide shots; in the medium ones the lens finds the people in the first moments.
      drawPlace(x, scenery, lens.view, W, H, body ? 0 : mode === "bust" ? (shot.people.length > 3 ? 0.35 : 0.72) : 1, lens.lift, pulse, t);
      behind(x, kit, air);
    }
    if (mode === "band") { bandIn(plan, t, k, b, pulse, lens.close); return; }

    const list = aside(t, apart(plan.marks.map((m) => ({ m, s: spotOf(m, lens, W, H, body) })), body)).sort((a, c) => a.s.order - c.s.order);
    if (halo && !body) { x.save(); x.globalCompositeOperation = "lighter"; for (const { m, s } of list) { const z = s.u * 7; x.globalAlpha = (mode === "card" ? 0.3 : 0.34 + 0.16 * pulse) * (1 - m.dim * 0.5); x.drawImage(kit.glow, s.x - z / 2, s.y - z / 2, z, z); } x.restore(); }
    for (const { m, s } of list) {
      const f = figures.get(`${shot.set}|${m.person.id}`);
      if (!f) continue;
      const strong = k, talk = voiceAt(m.person, t), face = faceNow(m.id, t + m.late, talk, m.person.expression, strong);
      if (body) {
        const dance = danceAt(film.song.style, b + 1, m.late, loud, m.id % 101);
        if (calm) dance.spin = 0;
        compose(f, face.eyes, face.mouth, 0.75 + 0.25 * pulse, true, turned(dance.spin));
        x.save();
        // A pool of light and a shadow under the feet; a floor that shines gives the legs back.
        const gloss = quality > 1 && (shot.people.length <= 3 || m.z < 0.1) ? scenery.spec.gloss : 0;
        x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.35; x.drawImage(kit.glow, s.x - s.u * 4.6, s.y - s.u * 1.1, s.u * 9.2, s.u * 2.2);
        x.globalCompositeOperation = "source-over"; x.globalAlpha = 0.5; x.fillStyle = light.ink; x.beginPath(); x.ellipse(s.x, s.y, s.u * 2.1, s.u * 0.42, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
        const bodyLook = { concept: film.concept, light, night: 0.22 + m.dim * 0.35, line: Math.max(1, U * 0.0016) };
        if (gloss) { x.save(); x.beginPath(); x.rect(0, s.y, W, H - s.y); x.clip(); x.translate(0, s.y * 2); x.scale(1, -1); x.globalAlpha = gloss; drawBody(x, f, bodyLook, s.x, s.y, s.u, dance, t, m.id % 101, 0); x.restore(); }
        drawBody(x, f, bodyLook, s.x, s.y, s.u, dance, t, m.id % 101, calm ? 0.2 : 1);
        x.restore();
      } else {
        // Short pictures come a little closer and lower, so their clothes reach the edge of the window.
        const short = clamp((H - (s.y + ((0.99 - f.fy) / (f.chin - f.fy)) * s.u)) / (s.u * 2)); s.u *= 1 + short * 0.12; s.y += short * s.u * 0.5;
        const d = busy(film.song.style, b - m.late, loud, m.id % 101, k, near);
        x.imageSmoothingQuality = near && quality ? "high" : "medium";
        compose(f, face.eyes, face.mouth, (0.62 + 0.38 * pulse) * (1 - m.dim * 0.3), false);
        x.save();
        const fx = s.x + (calm ? 0 : d.dx * s.u), fy = s.y + (calm ? 0 : d.dy * s.u);
        stamp(x, f, { x: fx, y: fy, u: s.u, rot: (calm ? 0 : d.rot) + lens.view.roll * 0.6, flip: m.flip, sx: s.squash * (1 + d.sq * 0.6), sy: 1 - d.sq, sway: calm ? 0 : d.sway + lens.around * 0.05 * (m.flip ? -1 : 1), tilt: calm ? 0 : d.tilt, nod: calm ? 0 : d.nod, wind: (near ? 0.007 : 0.005) * (calm ? 0.2 : 1), time: t + m.id % 7 }, H, near ? 24 : shot.people.length > 3 ? 11 : 15);
        x.restore(); x.imageSmoothingQuality = "low";
      }
    }
    if (mode !== "card") front(x, kit, air);
    else if (kit.set === "clouds" || kit.set === "rooftop") front(x, kit, { ...air, level: 0 });
  }

  /** Nobody hides behind anybody, and no face leaves the window. */
  function apart<T extends { s: { x: number; y: number; u: number } }>(list: T[], body: boolean): T[] {
    if (list.length < 2) return list;
    const row = [...list].sort((a, c) => a.s.x - c.s.x);
    for (let n = 0; n < 4; n++) for (let i = 1; i < row.length; i++) for (let j = 0; j < i; j++) {
      const a = row[j].s, c = row[i].s, room = (a.u + c.u) * (body ? 1.12 : 1.18), high = Math.abs(a.y - c.y) / (a.u + c.u);
      const need = room * clamp(1.25 - high * (body ? 0.3 : 0.55)) - (c.x - a.x);
      if (need > 0) { a.x -= need / 2; c.x += need / 2; }
    }
    const lo = Math.min(...row.map(({ s }) => s.x - s.u * 1.45)), hi = Math.max(...row.map(({ s }) => s.x + s.u * 1.45)), wide = W * 0.985;
    if (hi - lo > wide) { const k = wide / (hi - lo), mid = (hi + lo) / 2; for (const { s } of row) { s.x = W / 2 + (s.x - mid) * k; s.u *= 0.5 + k * 0.5; } } else { const go = lo < W * 0.008 ? W * 0.008 - lo : hi > W * 0.992 ? W * 0.992 - hi : 0; for (const { s } of row) s.x += go; }
    return list;
  }

  /** During the credits, on a wide window, they leave the right side to the names. */
  function aside<T extends { s: { x: number; y: number; u: number } }>(t: number, list: T[]): T[] {
    const { start, end } = film.credits, k = H > W || end <= start ? 0 : ease((t - start + 0.15) / 0.9);
    if (k > 0) for (const { s } of list) { s.x = lerp(s.x, W * 0.012 + s.x * 0.66, k); s.u *= 1 - 0.2 * k; s.y += H * 0.02 * k; }
    return list;
  }

  /** How she moves when only half of her is on the picture. */
  function busy(style: typeof film.song.style, q: number, loud: number, id: number, k: number, near: boolean) {
    const side = id % 2 ? 1 : -1, a = (near ? 0.55 : 1) * (0.55 + loud * 0.6), frac = q - Math.floor(q), slow = Math.sin(q * Math.PI * 0.5 + id);
    if (style === "ballad") return { dx: slow * 0.13 * a * side, dy: Math.sin(q * Math.PI * 0.25 + id) * 0.05, rot: slow * 0.02 * a * side, sway: Math.sin(q * Math.PI * 0.5 + id - 0.5) * 0.05 * a, tilt: Math.sin(q * Math.PI * 0.5 + id - 0.9) * 0.075 * a, nod: 0.5 * Math.max(0, Math.sin(q * 0.8 + id)), sq: 0.004 * Math.sin(q * 2) };
    if (style === "dance") { const w = q * Math.PI, c = Math.cos(w), step = Math.sign(c) * Math.abs(c) ** 0.6, high = Math.sin(w) ** 2; return { dx: step * 0.2 * a, dy: -high * 0.16 * a, rot: -Math.cos(w - 0.55) * 0.036 * a, sway: Math.cos(w - 0.35) * 0.06 * a, tilt: Math.cos(w - 1.05) * 0.1 * a, nod: Math.exp(-5 * frac) * 1.1 * a, sq: (0.5 - high) * 0.03 * a }; }
    const drop = Math.exp(-4.5 * frac), s = Math.sin(q * Math.PI * 0.5 + (id % 3) * 0.2), go = Math.sign(s) * Math.abs(s) ** 0.5;
    return { dx: go * 0.17 * a * side, dy: (drop * 0.17 - 0.05) * a, rot: go * 0.036 * a * side, sway: Math.sin(q * Math.PI * 0.5 - 0.4) * 0.06 * a * side, tilt: -Math.sin(q * Math.PI * 0.5 - 0.8) * 0.09 * a * side, nod: drop * 1.8 * a, sq: drop * 0.028 * a };
  }

  /** Only her eyes: a slanted window opens over the place, with lines of speed. */
  function bandIn(plan: Plan, t: number, k: number, b: number, pulse: number, close: number) {
    const m = plan.marks[0], f = figures.get(`${plan.shot.set}|${m.person.id}`), tall = H > W, open = out3(clamp((t - plan.shot.start) * 5)), hh = H * (tall ? 0.15 : 0.25) * (0.15 + 0.85 * open), lean = W * 0.035 * plan.dir, cy = H * (tall ? 0.44 : 0.47), light = SET_LIGHT[plan.shot.set];
    if (!f) return;
    x.save(); x.fillStyle = rgba(p.ink, 0.5); x.fillRect(0, 0, W, H);
    const path = (g: number) => { x.beginPath(); x.moveTo(-9, cy - hh - lean - g); x.lineTo(W + 9, cy - hh + lean - g); x.lineTo(W + 9, cy + hh + lean + g); x.lineTo(-9, cy + hh - lean + g); x.closePath(); };
    path(H * 0.013); x.fillStyle = p.hot; x.fill(); path(H * 0.004); x.fillStyle = p.pale; x.fill(); path(0); x.clip();
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, light.ink); g.addColorStop(0.5, light.air); g.addColorStop(1, light.ink); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = rgba(p.pale, 0.55); for (let i = 0; i < 26; i++) { const y = cy - hh + hash(i) * hh * 2, w = W * (0.15 + hash(i, 2) * 0.4), px = loop(hash(i, 3) * W * 1.6 + plan.dir * b * W * (0.7 + hash(i, 4)), W * 1.6) - W * 0.4; x.fillRect(px, y, w, Math.max(1, H * 0.003 * (1 + (i % 3)))); }
    const face = faceNow(m.id, t, voiceAt(m.person, t), m.person.expression, k), u = m.u * Math.min(W, H) * close * (1 + k * 0.05);
    compose(f, face.eyes, face.mouth, 0.7 + 0.3 * pulse, false);
    stamp(x, f, { x: W * (m.x + plan.dir * (0.05 - k * 0.08)), y: cy + u * 0.02, u, rot: 0, flip: false, sx: 1, sy: 1, sway: 0, tilt: 0, nod: 0, wind: 0.004, time: t }, H, 14);
    x.restore();
  }

  /** The film itself: leaks of light, dark edges, dots, grain, bars. */
  function finish(t: number, energy: number, pulse: number) {
    const S = Math.max(W, H), loud = energy / 3;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    x.globalCompositeOperation = "screen";
    leaks.forEach((l, i) => { const s = i ? 1 : -1, z = S * (0.9 + 0.2 * Math.sin(t * 0.7 + i * 2)); x.globalAlpha = (0.2 + 0.14 * Math.sin(t * 0.9 + i * 2.4) + 0.12 * pulse * loud) * (film.concept === "elegant" ? 0.7 : 1); x.drawImage(l, W * (0.5 + s * (0.56 + 0.05 * Math.sin(t * 0.5 + i))) - z / 2, H * (i ? 0.1 : 0.72) - z / 2 + Math.sin(t * 0.6 + i) * H * 0.08, z, z); });
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    if (vignette) x.drawImage(vignette, 0, 0, W, H);
    if (dots) { x.globalAlpha = film.concept === "rebel" ? 0.75 : 0.5; x.drawImage(dots, 0, 0, W, H); }
    if (grain && quality) { const n = Math.floor(t * 24), ox = Math.floor(hash(n) * 160), oy = Math.floor(hash(n, 2) * 160); x.globalCompositeOperation = "overlay"; x.globalAlpha = p.grain * 1.7; x.setTransform(1, 0, 0, 1, -ox, -oy); x.fillStyle = grain; x.fillRect(0, 0, W + 160, H + 160); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; }
    if (film.concept === "retro") {
      // Old film: a scratch and a hair, now and then.
      const n = Math.floor(t * 8); x.globalAlpha = 0.28; x.fillStyle = "#fff1d2"; if (hash(n) > 0.55) x.fillRect(hash(n, 3) * W, 0, Math.max(1, W * 0.001), H); if (hash(n, 5) > 0.7) { x.beginPath(); x.arc(hash(n, 6) * W, hash(n, 7) * H, W * 0.002, 0, TAU); x.fill(); }
      // Round corners, like a projector.
      const r = Math.min(W, H) * 0.05; x.globalAlpha = 1; x.fillStyle = "#0d0305"; x.beginPath(); x.rect(0, 0, W, H); x.roundRect(0, 0, W, H, r); x.fill("evenodd");
    }
    x.globalAlpha = 1;
  }
  function confetti(t: number, from: number) {
    // Grand and full: it falls in the last chorus.
    const U = Math.min(W, H), age = t - from, n = level === 2 ? 90 : 44;
    if (age < 0 || !level || calm) return;
    const a = clamp(age * 1.5);
    x.save(); x.globalAlpha = a;
    for (let i = 0; i < n; i++) { const v = 0.16 + hash(i, 3) * 0.2, y = loop(hash(i, 2) + age * v, 1.15) * H - H * 0.08; if (age * v < hash(i, 2) - 0.9) continue; const z = U * (0.009 + hash(i, 4) * 0.014) * (i % 9 ? 1 : 2.4), turn = Math.cos(age * (3 + hash(i, 5) * 4) + i); x.setTransform(turn, hash(i) - 0.5, -(hash(i) - 0.5), 1, loop(hash(i) * W + Math.sin(age * 1.4 + i) * W * 0.03, W), y); x.fillStyle = p.pop[i % p.pop.length]; x.fillRect(-z / 2, -z, z, z * 1.9); }
    x.restore();
  }

  function glitch(t: number, k: number) {
    // Rebel: the picture jumps in slices for an instant.
    const n = Math.floor(t * 24); for (let i = 0; i < 6; i++) { const y = Math.floor(hash(n, i) * H * 0.92), h = Math.max(3, H * (0.012 + 0.07 * hash(n, i + 9))), go = (hash(n, i + 20) - 0.5) * W * 0.13 * k; x.drawImage(view, 0, y, W, h, go, y, W, h); }
  }

  /** Before the pictures come: the name of the video over the light of the concept. */
  function waiting(t: number) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    const g = x.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, p.ink); g.addColorStop(1, mix(p.shade, p.hot, 0.25)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (lettered) drawTitle(x, film, fonts, 0.55, t, W, H, 0);
  }

  function draw(t0: number) {
    if (gone) return;
    if (set) watch(t0);
    fit();
    if (!set || !plans.length) { waiting(t0); return; }
    const t = clamp(t0, 0, film.duration - 0.001), at = Math.max(0, plans.findLastIndex((q) => q.shot.start <= t)), now = plans[at], next = plans[at + 1], { shot } = now, b = t / beat, pulse = Math.exp(-4.2 * (b - Math.floor(b)));
    const since = t - shot.start, left = shot.end - t, WHIP = 0.13;
    drawShot(now, t);
    // Whip: the picture is thrown sideways, and the next one arrives from the other side.
    const leaving = next?.shot.cut === "whip" && left < WHIP && !calm, arriving = shot.cut === "whip" && since < WHIP && at > 0 && !calm;
    if (leaving || arriving) {
      const q = leaving ? (1 - left / WHIP) ** 2 : -((1 - since / WHIP) ** 2), dir = (leaving ? now : plans[at - 1]).dir;
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
      const n = 7, go = q * W * 0.55 * -dir, smear = Math.abs(q) * W * 0.3;
      for (let i = 0; i < n; i++) { x.globalAlpha = 1 / (i + 1.3); x.drawImage(view, 0, 0, W, H, go + ((i / (n - 1)) - 0.5) * smear - smear * 0.3, 0, W + smear * 0.6, H); }
      x.restore();
    }
    if (film.concept === "rebel" && !calm && at > 0 && since < 0.12 && shot.energy > 1) glitch(t, 1 - since / 0.12);
    const last = film.shots.findLast((q) => q.moment === "finale" && q.energy > 1), first = film.shots.find((q) => q.moment === "finale");
    if (first && last) confetti(t, first.start);
    finish(t, shot.energy, calm ? 0.2 : pulse);
    // Flash and fade of the cut.
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (shot.cut === "flash" && since < 0.42) { x.globalAlpha = (calm ? 0.25 : 0.82) * (1 - ease(since / 0.42)); x.fillStyle = p.flash; x.fillRect(0, 0, W, H); }
    const fadeIn = shot.cut === "fade" && since < 0.3 ? 1 - ease(since / 0.3) : 0, fadeOut = next?.shot.cut === "fade" && left < 0.24 ? 1 - left / 0.24 : 0, dark = Math.max(fadeIn, fadeOut);
    if (dark > 0) { x.globalAlpha = dark; x.fillStyle = film.concept === "dreamy" && at ? "#efe6ff" : film.concept === "elegant" && at ? "#dfe8fb" : p.ink; x.fillRect(0, 0, W, H); }
    x.globalAlpha = 1;
    words(t, calm ? 0.2 : pulse);
  }

  function words(t: number, pulse: number) {
    const tall = H > W, title = film.title_, end = film.credits, inTitle = t < title.end && title.end > title.start, inEnd = t >= end.start && end.end > end.start, bars = !tall && p.bars ? H * p.bars : 0;
    if (inEnd) drawCredits(x, film, fonts, names, (t - end.start) / Math.max(0.5, end.end - end.start), W, H, options.words);
    else {
      if (inTitle) drawTitle(x, film, fonts, (t - title.start) / (title.end - title.start), t, W, H, pulse);
      const line = film.lines.findLast((l) => t >= l.start && t < l.end + 0.24);
      // On a wide window the name of the group is where the words would be.
      if (line && (tall || !inTitle)) drawLine(x, film.concept, fonts, line, t, W, H, H * (tall ? 0.8 : bars ? 0.83 : 0.86), pulse);
    }
    if (bars) { x.fillStyle = "#000"; x.fillRect(0, 0, W, bars); x.fillRect(0, H - bars, W, bars); }
    if (t > film.duration - 0.7 && title.end > title.start) { x.globalAlpha = ease(1 - (film.duration - t) / 0.7) * 0.9; x.fillStyle = p.ink; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  }

  /** Shown on the page. The hidden canvas of the recording (one pixel big) always keeps its size. */
  const seenNow = () => view.isConnected && view.clientWidth > 4;
  function sizeTo(w: number, h: number) {
    const k = seenNow() ? Math.min(1, Math.sqrt(most / Math.max(1, w * h))) : 1;
    W = Math.max(2, Math.round(w * k)); H = Math.max(2, Math.round(h * k));
    if (view.width !== W || view.height !== H) { view.width = W; view.height = H; }
  }
  /** On the page (never while it is recorded): when the frames come late, fewer pixels. The composition does not change. */
  function watch(t: number) {
    const now = performance.now(), gap = now - seen.at, went = t - seen.t;
    if (seenNow() && asked[0] && went > 0 && went < 0.2 && gap < 200) { slow = slow * 0.95 + (gap > 27 ? 0.05 : 0); if (slow > 0.6 && most > 4.2e5) { most *= 0.68; slow = 0; sizeTo(...asked); } }
    seen = { t, at: now };
  }

  const ready = build().catch(() => undefined);
  return {
    ready, draw,
    resize: (w, h) => { asked = [w, h]; sizeTo(w, h); },
    destroy: () => { gone = true; clearShelf(shelf); places.clear(); kits.clear(); figures.clear(); },
  };
};

const PAINTERS = new Map<Locale, CreateMvPainter>(), PREVIEWS = new Map<Locale, CreateMvPainter>();
/** The painter with the last card in the language of the game. Always the same function for the same language: useMv needs that. */
export function mvPainterOf(locale: Locale): CreateMvPainter {
  const had = PAINTERS.get(locale);
  if (had) return had;
  const { premiere, studio } = getMvCopy(locale), words: CreditWords = { ...premiere.credits, director: studio.director.name }, made: CreateMvPainter = (view, film, options) => createMvPainter(view, film, { ...options, words });
  PAINTERS.set(locale, made);
  return made;
}
/** For a screen that waits: while nothing plays (moment 0) it shows the title, or a good moment of a preview, instead of the first, dark picture. The recording starts at the real beginning. */
export function mvPreviewOf(locale: Locale): CreateMvPainter {
  const had = PREVIEWS.get(locale);
  if (had) return had;
  const made: CreateMvPainter = (view, film, options) => { const p = mvPainterOf(locale)(view, film, options), { start, end } = film.title_, still = end > start ? start + (end - start) * 0.6 : Math.min(film.duration * 0.4, 1.6); return { ...p, draw: (t) => p.draw(t <= 0 && view.clientWidth > 4 ? still : t) }; };
  PREVIEWS.set(locale, made);
  return made;
}
