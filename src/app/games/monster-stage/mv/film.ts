/**
 * Fase 2, package 2: from the save to the film. Four scenes over the four moments of the song, cut on the beat: the more
 * energy, the shorter the shots. Whoever sings is on screen when she is in the scene, and the face the player caught is
 * kept for the strongest moment of each scene. Pure: the same save always gives the same film.
 *
 * The shots cover the whole film, from 0 to `duration`: the title goes over the first one, the credits over the last.
 */

import type { Locale } from "@/lib/i18n/config";

import { singleSheet } from "../content/debut-songs.ts";
import { debutWork, theSeven } from "../debut.ts";
import type { GameState } from "../engine.ts";
import type { Expression } from "../expressions.ts";
import { faceOf } from "../face.ts";
import { MOMENTS, MOMENT_ENERGY, mvOf, sceneEnergy, type Moment, type MvBudget, type MvScene } from "../mv.ts";
import { roadOf } from "../road.ts";
import { givenName } from "../stage/cast.ts";
import { cutSingle, type CutPiece } from "../stage/music/cut.ts";
import { buildSong } from "../stage/music/song.ts";
import { PART_OF, coveredVoices } from "../stage/seven.ts";
import type { Film, FilmLine, FilmPerson, Shot } from "./contract.ts";

export const SITE = "themonsterarchive.com/games/monster-stage";
/** Never the name of the agency: people put their own there. */
export const NO_GROUP = "Monster Stage";
export const SHOTS = { min: 14, max: 22 } as const;

/**
 * What the assembly screen shows before anything is paid. `scenes[i]` plays in `moments[i]` (all four when missing): to
 * see one scene alone, give one scene and its moment. Only the part of the song of those moments is played.
 */
export type FilmPlan = { game: GameState; locale: Locale; scenes: readonly MvScene[]; moments?: readonly Moment[]; budget?: MvBudget };

/** Beats of each shot of a stretch, by how much energy it has. They sum to the stretch. */
const RHYTHMS: Record<8 | 16, Record<1 | 2 | 3, number[][]>> = {
  8: { 1: [[4, 4], [3, 5]], 2: [[4, 2, 2], [2, 2, 4]], 3: [[2, 2, 2, 2], [2, 2, 1, 1, 2]] },
  16: { 1: [[4, 4, 4, 4], [4, 2, 2, 4, 4]], 2: [[4, 2, 2, 4, 4], [2, 2, 4, 4, 2, 2]], 3: [[2, 2, 4, 2, 2, 4], [2, 2, 2, 2, 4, 2, 2]] },
};
type Cut = { start: number; end: number; piece: CutPiece; moment: Moment; scene: number; first: boolean };

function dice(seed: number) {
  let h = Math.imul(seed ^ 0x2f6b1d93, 0x85ebca6b);
  return () => { let t = (h += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Where the film is cut: every cut is on a beat. */
function cutsOf(pieces: CutPiece[], scenes: readonly MvScene[], moments: readonly Moment[], beat: number, roll: () => number): Cut[] {
  const out: Cut[] = [];
  let before: Moment | null = null;
  for (const piece of pieces) {
    const scene = moments.indexOf(piece.moment), first = piece.moment !== before;
    before = piece.moment;
    // The last hit is held under the credits.
    const beats = Math.round((piece.end - piece.start) / beat), last = piece.id === "outro";
    const energy = Math.round((MOMENT_ENERGY[piece.moment] * 2 + sceneEnergy(scenes[scene])) / 3) as 1 | 2 | 3, options = RHYTHMS[beats >= 16 ? 16 : 8][energy];
    const rhythm = last ? [beats] : [...options[Math.floor(roll() * options.length)]], left = beats - rhythm.reduce((a, b) => a + b, 0);
    if (left) rhythm[rhythm.length - 1] += left;
    let at = 0;
    rhythm.forEach((n, i) => { out.push({ start: piece.start + at * beat, end: i === rhythm.length - 1 ? piece.end : piece.start + (at + n) * beat, piece, moment: piece.moment, scene, first: first && i === 0 }); at += n; });
  }
  if (moments.length < MOMENTS.length) return out;
  const beatsOf = (c: Cut) => Math.round((c.end - c.start) / beat);
  // Too calm: the longest shot of the loudest moment becomes two. Too busy: the two shortest neighbours become one.
  while (out.length < SHOTS.min) {
    const i = out.reduce((best, c, k) => (c.piece.id !== "outro" && k > 0 && beatsOf(c) >= 2 && (best < 0 || beatsOf(c) * 10 + MOMENT_ENERGY[c.moment] > beatsOf(out[best]) * 10 + MOMENT_ENERGY[out[best].moment]) ? k : best), -1);
    if (i < 0) break;
    const c = out[i], half = c.start + Math.floor(beatsOf(c) / 2) * beat;
    out.splice(i, 1, { ...c, end: half }, { ...c, start: half, first: false });
  }
  while (out.length > SHOTS.max) {
    const i = out.reduce((best, c, k) => (k > 1 && c.piece === out[k - 1].piece && (best < 0 || beatsOf(c) + beatsOf(out[k - 1]) < beatsOf(out[best]) + beatsOf(out[best - 1])) ? k : best), -1);
    if (i < 0) break;
    out.splice(i - 1, 2, { ...out[i - 1], end: out[i].end });
  }
  return out;
}

/** The strongest moment of each scene: the first beat of the chorus and of the finale, the killing part (or the last word) of the bridge, the shot after the title. */
function peakOf(cuts: Cut[], scene: number) {
  const mine = cuts.flatMap((c, i) => (c.scene === scene ? [i] : [])), { moment } = cuts[mine[0]];
  if (moment === "opening") return mine[1] ?? mine[0];
  if (moment === "bridge") return mine.find((i) => cuts[i].piece.id === "killing") ?? mine[mine.length - 1];
  return mine[0];
}

function filmFrom({ game, locale, scenes, moments = MOMENTS, budget = "simple" }: FilmPlan): Film | null {
  const { concept, single } = debutWork(game), here = moments.slice(0, scenes.length);
  if (!concept || !single || !here.length) return null;
  const sheet = singleSheet(locale, concept, single.style), voices = coveredVoices(game, single.voices), seven = theSeven(game);
  const { song, pieces } = cutSingle(buildSong(single.style, single.seed, "single", concept), here.length < MOMENTS.length ? here : undefined);
  const roll = dice(single.seed * 31 + scenes.reduce((n, s) => n * 7 + s.set.length + s.cast.length * 3 + sceneEnergy(s), 1)), who = (id: string) => seven.find((t) => t.id === id);
  // Somebody who is gone leaves her place to one of the seven who is not in the scene yet.
  const casts = scenes.map((s) => { const list = s.cast.flatMap((id) => who(id) ?? []); return list.length ? list : seven.slice(0, 1); });
  if (casts.some((c) => !c.length)) return null;

  /** Who sings a piece at a moment: the owner of the part first, then the second voice that joins her. */
  const singers = (piece: CutPiece, t: number): string[] => {
    if (piece.id === "outro") return [voices.extras.final];
    const part = PART_OF[piece.id], out = part ? [voices.parts[part]] : [];
    if (piece.id === "chorus") out.push(voices.extras.harmony);
    if (piece.id === "verse" && t > (piece.start + piece.end) / 2) out.push(voices.extras.echo);
    return [...new Set(out)];
  };

  const cuts = cutsOf(pieces, scenes, here, song.beat, roll), peaks = new Set(here.map((_, i) => peakOf(cuts, i))), turn = casts.map(() => 1), shots: Shot[] = [];
  cuts.forEach((c, i) => {
    const scene = scenes[c.scene], cast = casts[c.scene], lead = cast[0], sing = singers(c.piece, c.start), voice = cast.find((t) => t.id === sing[0]) ?? cast.find((t) => sing.includes(t.id));
    const peak = peaks.has(i), end = c.piece.id === "outro", before = shots.at(-1), next = cuts[i + 1], beats = Math.round((c.end - c.start) / song.beat);
    /** The next of the cast in turn, so everybody of a big scene gets a shot. */
    const other = (skip: string[]) => { for (let k = 0; k < cast.length; k += 1) { const t = cast[turn[c.scene]++ % cast.length]; if (!skip.includes(t.id)) return t; } return null; };
    const make = (size: Shot["size"], first: string | undefined): { size: Shot["size"]; people: FilmPerson[] } => {
      const head = cast.find((t) => t.id === first) ?? lead, room = size === "close" ? 1 : size === "medium" ? Math.min(cast.length, cast.length > 3 ? 3 : 2) : cast.length, group = [head];
      if (size === "medium" && voice && !group.includes(voice) && group.length < room) group.push(voice);
      if (size === "wide") group.push(...cast.filter((t) => t !== head)); else while (group.length < room) { const t = other(group.map((x) => x.id)); if (!t) break; group.push(t); }
      const face = (id: string): Expression => (peak && id === lead.id ? scene.take.expression : c.moment === "chorus" || c.moment === "finale" ? "happy" : "normal");
      return { size, people: group.map((t) => ({ id: t.id, name: givenName(t), face: faceOf(t.look), expression: face(t.id), sings: sing.includes(t.id) })) };
    };
    const same = (s: { size: Shot["size"]; people: FilmPerson[] }) => before && before.scene === c.scene && before.size === s.size && (s.size === "wide" || before.people[0].id === s.people[0].id);
    // A scene opens wide enough to see the place, the big moments are close, and the rest goes in and out.
    const turns: Shot["size"][] = before?.scene === c.scene ? (before.size === "wide" ? ["close", "medium"] : before.size === "close" ? ["medium", "wide"] : beats <= 2 ? ["close", "wide"] : ["wide", "close"]) : [];
    if (roll() < 0.35) turns.reverse();
    const wish: Shot["size"][] = end ? ["wide", "medium"] : peak && c.moment !== "opening" ? ["medium", "close", "wide"] : peak ? ["close", "medium", "wide"] : c.first ? ["wide", "medium", "close"] : [...turns, "wide", "medium", "close"];
    // The player's face at the peak; whoever sings; else somebody who was not seen for a while.
    const front = peak || end || c.first ? (peak || !voice ? lead.id : voice.id) : (voice ?? other(before?.people[0] ? [before.people[0].id] : []))?.id;
    let shot = make(wish[0], front);
    for (const size of wish.slice(1)) { if (!same(shot)) break; shot = make(size, front); }
    const loud = c.moment === "chorus" || c.moment === "finale";
    shots.push({
      start: c.start, end: c.end, scene: c.scene, moment: c.moment, set: scene.set, camera: scene.camera, ...shot,
      energy: Math.max(1, Math.min(3, Math.round((MOMENT_ENERGY[c.moment] + sceneEnergy(scene)) / 2))),
      cut: !i || (c.first && !loud) ? "fade" : c.first ? "flash" : loud && beats <= 2 && sceneEnergy(scene) === 3 && roll() < 0.3 && next ? "whip" : "cut",
    });
  });

  const lines: FilmLine[] = pieces.flatMap((p, i) => {
    const part = PART_OF[p.id], name = part ? who(voices.parts[part]) : undefined;
    return p.lines.flatMap((k, n) => { const at = song.sections[i].lines![n], text = part ? (sheet.lines[part] as string[])[k] : undefined; return text ? [{ start: at.start, end: at.end, text, name: name ? givenName(name) : "" }] : []; });
  });
  const whole = here.length === MOMENTS.length, last = pieces.at(-1)!;
  return {
    concept, title: sheet.title, group: roadOf(game).groupName ?? NO_GROUP, budget, shots, lines, song, duration: song.duration, site: SITE,
    // A preview of one scene has no cards.
    title_: whole ? { start: 0, end: song.beat * 4 } : { start: 0, end: 0 }, credits: whole ? { start: last.start + song.beat * 0.5, end: song.duration } : { start: song.duration, end: song.duration },
  };
}

/** The music video of the save, or null before the shoot. */
export function buildFilm(game: GameState, locale: Locale): Film | null {
  const video = mvOf(game);
  return video ? filmFrom({ game, locale, scenes: video.scenes, budget: video.budget }) : null;
}
/** The preview, from a plan that nobody paid yet. */
export const filmOf = (plan: FilmPlan): Film | null => filmFrom(plan);
