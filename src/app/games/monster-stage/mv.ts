/**
 * Fase 2 (Debut), package 2: the music video of the debut single. Four scenes: where, who, how the camera moves, one take
 * of each, and the order they are edited in. Pure rules, no text: texts are in content/mv-copy.ts.
 *
 * It opens when the recording of the single starts (they film over the guide track), so nobody waits twice. Plan, takes
 * and order live on the screen until the button: only then something is paid. What the player watches is film() in mv/.
 */

import { clone, type Attr, type DayEvent, type GameState, type Rank, type Trainee } from "./engine.ts";
import { debutWork, theSeven, type Concept } from "./debut.ts";
import { stageGrade } from "./phase0.ts";
import { PRODUCER_DISCOUNT } from "./road.ts";
import { TAKE_POINTS, type Take } from "./road/filming.ts";
import { staffPower } from "./facilities.ts";
import { M } from "./units.ts";

export const SETS = ["ballroom", "warehouse", "laundry", "rink", "clouds", "rooftop", "platform", "arcade"] as const;
export type MvSet = (typeof SETS)[number];
/** What each place asks for, and how much energy it has: 1 calm, 2 alive, 3 the peak. */
export const SET: Record<MvSet, { attr: Attr; energy: 1 | 2 | 3 }> = {
  ballroom: { attr: "visual", energy: 1 }, warehouse: { attr: "rap", energy: 3 }, laundry: { attr: "variety", energy: 2 }, rink: { attr: "dance", energy: 3 },
  clouds: { attr: "vocal", energy: 1 }, rooftop: { attr: "vocal", energy: 1 }, platform: { attr: "charisma", energy: 2 }, arcade: { attr: "variety", energy: 3 },
};
/** The three places that look like each concept. */
export const CONCEPT_SETS: Record<Concept, [MvSet, MvSet, MvSet]> = {
  elegant: ["ballroom", "rooftop", "platform"], rebel: ["warehouse", "platform", "rooftop"], colorful: ["laundry", "arcade", "rink"], retro: ["rink", "laundry", "arcade"], dreamy: ["clouds", "rooftop", "ballroom"],
};

/** How the camera moves: closer, beside them, around them. `energy` is added to the one of the place. */
export const CAMERAS = ["push", "track", "orbit"] as const;
export type Camera = (typeof CAMERAS)[number];
export const CAMERA_ENERGY: Record<Camera, number> = { push: -1, track: 0, orbit: 1 };

export const SCENES = 4;
/** One, two or three of them tell a story; all seven dance. */
export const CAST_SIZES = [1, 2, 3, 7] as const;
export type MvScene = { set: MvSet; cast: string[]; camera: Camera; take: Take };
/** The four moments of the song in the video, in order, and the energy each one asks for (1 to 3). */
export const MOMENTS = ["opening", "chorus", "bridge", "finale"] as const;
export type Moment = (typeof MOMENTS)[number];
export const MOMENT_ENERGY: Record<Moment, 1 | 2 | 3> = { opening: 2, chorus: 3, bridge: 1, finale: 3 };

export type MvBudget = "simple" | "full" | "grand";
export const MV_BUDGETS: MvBudget[] = ["simple", "full", "grand"];
/** Clothes and sets included. `points`: on the score of the video, as the button says. */
export const MV: Record<MvBudget, { cost: number; days: number; points: number }> = {
  simple: { cost: 12 * M, days: 7, points: 0 }, full: { cost: 24 * M, days: 11, points: 6 }, grand: { cost: 40 * M, days: 16, points: 12 },
};
/** Taken from everybody on the day of the shoot. */
export const SHOOT = { energy: 15, minEnergy: 20, hype: 2 } as const;

export const MV_PIECES = ["sets", "cast", "takes", "order", "everyone", "budget"] as const;
export type MvPiece = (typeof MV_PIECES)[number];
export type MusicVideo = {
  budget: MvBudget;
  /** In the order they are seen: scenes[i] plays in MOMENTS[i]. */
  scenes: MvScene[];
  startDay: number; readyDay: number;
  /** Written when it goes to the editing room. The pieces sum to the score. */
  score: number; grade: Rank; pieces: Record<MvPiece, number>;
  /** The player already saw the premiere inside the agency. */
  watched?: boolean;
};

export type MvStep = "single" | "free" | "editing" | "ready";
export const mvOf = (s: GameState): MusicVideo | null => debutWork(s).video ?? null;
export function mvStep(s: GameState): MvStep {
  const v = mvOf(s);
  if (v) return s.day >= v.readyDay ? "ready" : "editing";
  return debutWork(s).single ? "free" : "single";
}
export const mvCost = (s: GameState, budget: MvBudget) => Math.round((MV[budget].cost * (1 - Math.min(1, staffPower(s, "producer") / 3) * PRODUCER_DISCOUNT)) / (M / 10)) * (M / 10);

export const sceneEnergy = (scene: Pick<MvScene, "set" | "camera">) => Math.max(1, Math.min(3, SET[scene.set].energy + CAMERA_ENERGY[scene.camera]));
/** 0..1: how well the energy of a scene suits a moment of the song. */
export const momentFit = (scene: Pick<MvScene, "set" | "camera">, moment: Moment) => 1 - Math.abs(sceneEnergy(scene) - MOMENT_ENERGY[moment]) / 2;

const MAX: Record<Exclude<MvPiece, "budget">, number> = { sets: 16, cast: 34, takes: 18, order: 12, everyone: 8 };
/** The score, piece by piece. PROVISIONAL numbers: Programação tunes them. */
export function mvResult(s: GameState, scenes: readonly MvScene[], budget: MvBudget): { score: number; grade: Rank; pieces: Record<MvPiece, number> } {
  const { concept } = debutWork(s), who = (id: string) => s.trainees.find((t) => t.id === id), mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
  const loved = concept ? CONCEPT_SETS[concept] : [], seen = new Set(scenes.flatMap((x) => x.cast)), seven = theSeven(s);
  const pieces: Record<MvPiece, number> = {
    sets: Math.round(MAX.sets * mean(scenes.map((x) => ((loved as readonly MvSet[]).includes(x.set) ? 1 : 0.4)))),
    cast: Math.round(MAX.cast * mean(scenes.map((x) => mean(x.cast.map((id) => (who(id)?.attrs[SET[x.set].attr] ?? 0) / 100))))),
    takes: Math.round(MAX.takes * mean(scenes.map((x) => TAKE_POINTS[x.take.mark]))),
    order: Math.round(MAX.order * mean(scenes.map((x, i) => momentFit(x, MOMENTS[i])))),
    everyone: Math.round(MAX.everyone * (seven.filter((t) => seen.has(t.id)).length / Math.max(1, seven.length))),
    budget: MV[budget].points,
  };
  const score = Math.max(0, Math.min(100, MV_PIECES.reduce((n, p) => n + pieces[p], 0)));
  return { score, grade: stageGrade(score), pieces };
}

export const shootBlock = (s: GameState): { away: Trainee[]; tired: Trainee[] } => {
  const seven = theSeven(s);
  return { away: seven.filter((t) => t.activity.kind === "job"), tired: seven.filter((t) => t.activity.kind !== "job" && t.energy < SHOOT.minEnergy) };
};
/** Four scenes, four different places, one, two, three or all seven of them in each. */
export const scenesReady = (s: GameState, scenes: readonly Partial<MvScene>[]): scenes is MvScene[] => {
  const ids = theSeven(s).map((t) => t.id);
  return scenes.length === SCENES && new Set(scenes.map((x) => x.set)).size === SCENES
    && scenes.every((x) => x.set && x.camera && x.take && x.cast && (CAST_SIZES as readonly number[]).includes(x.cast.length) && new Set(x.cast).size === x.cast.length && x.cast.every((id) => ids.includes(id)));
};

/** The end of the shoot: paid now, and the four scenes go to the editing room in this order. */
export function shootVideo(state: GameState, plan: { scenes: MvScene[]; budget: MvBudget }): GameState {
  const cost = mvCost(state, plan.budget), block = shootBlock(state);
  if (mvStep(state) !== "free" || state.money < cost || block.away.length || block.tired.length || !scenesReady(state, plan.scenes)) return state;
  const next = clone(state), { score, grade, pieces } = mvResult(next, plan.scenes, plan.budget);
  next.money -= cost;
  for (const t of theSeven(next)) t.energy = Math.max(0, t.energy - SHOOT.energy);
  const single = debutWork(next).single!;
  // It can't be finished before the song is.
  next.debutRoom!.video = { budget: plan.budget, scenes: plan.scenes, startDay: next.day, readyDay: Math.max(next.day + MV[plan.budget].days, single.readyDay), score, grade, pieces };
  next.log.unshift({ day: next.day, key: "logMvShoot", vars: { cost } });
  return next;
}

/** What this part does when a new day starts (in place). Returns the news. */
export function mvDay(s: GameState): DayEvent[] {
  const v = mvOf(s);
  if (!v || v.readyDay !== s.day) return [];
  s.log.unshift({ day: s.day, key: "logMvReady", vars: { grade: v.grade } });
  return [{ key: "eventMvReady" }];
}
/** The first time the seven watch it (the button of the premiere). */
export function watchVideo(state: GameState): GameState {
  if (mvStep(state) !== "ready" || mvOf(state)!.watched) return state;
  const next = clone(state);
  next.debutRoom!.video!.watched = true;
  return next;
}
