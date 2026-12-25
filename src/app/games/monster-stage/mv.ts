/**
 * Fase 2 (Debut), package 2: the music video of the debut single. Four scenes: where, who, how the camera moves, one take
 * of each, and the order they are edited in. Pure rules, no text: texts are in content/mv-copy.ts.
 *
 * It opens when the recording of the single starts (they film over the guide track), so nobody waits twice. Plan, takes
 * and order live on the screen until the button: only then something is paid. What the player watches is buildFilm() in
 * mv/film.ts. The dice come from roadDice: the seed of the save is read, never moved.
 */

import { clone, type Attr, type DayEvent, type GameState, type Rank, type Trainee } from "./engine.ts";
import { debutWork, theSeven, type Concept } from "./debut.ts";
import { staffPower } from "./facilities.ts";
import { remember } from "./memories.ts";
import { stageGrade } from "./phase0.ts";
import { tellMv, tellMvShoot } from "./phone.ts";
import { PRODUCER_DISCOUNT, roadDice } from "./road.ts";
import { TAKE_POINTS, autoTakes, planTakes, type Take, type TakePlan } from "./road/filming.ts";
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
/** A scene on paper, before the camera rolls. */
export type ScenePlan = Omit<MvScene, "take">;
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
/** Taken from each of the seven on the day of the shoot: all of them go to the set, also who is in no scene. */
export const SHOOT = { energy: 15, minEnergy: 20 } as const;

export const MV_PIECES = ["sets", "cast", "takes", "order", "everyone", "budget"] as const;
export type MvPiece = (typeof MV_PIECES)[number];
export type MusicVideo = {
  budget: MvBudget;
  /** In the order they are seen: scenes[i] plays in MOMENTS[i]. */
  scenes: MvScene[];
  startDay: number; readyDay: number;
  /** Written when it goes to the editing room. The pieces (and `snow`) sum to the score. */
  score: number; grade: Rank; pieces: Record<MvPiece, number>;
  /** One more scene, filmed in the snow after the others (phase2.ts): its points, already in the score. */
  snow?: number;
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

/**
 * The most each piece can give: with the 12 of the biggest budget, 100. `cast` is training: how good each one is at what
 * the place asks for, today, from CAST_FROM (nobody would film it) to 100. A missed take costs less than two points
 * against the ones of the crew.
 */
export const MV_MAX: Record<Exclude<MvPiece, "budget">, number> = { sets: 14, cast: 38, takes: 16, order: 12, everyone: 8 };
const CAST_FROM = 45;
/** A place that doesn't look like the concept is still a place. */
const OTHER_SET = 0.4;
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
/** The score, piece by piece. Each one is rounded by itself: the numbers on the screen are the whole sum. */
export function mvResult(s: GameState, scenes: readonly MvScene[], budget: MvBudget): { score: number; grade: Rank; pieces: Record<MvPiece, number> } {
  const { concept } = debutWork(s), who = (id: string) => s.trainees.find((t) => t.id === id), seven = theSeven(s), seen = new Set(scenes.flatMap((x) => x.cast));
  const loved = scenes.filter((x) => concept && (CONCEPT_SETS[concept] as readonly MvSet[]).includes(x.set)).length;
  const pieces: Record<MvPiece, number> = {
    // Only three places look like each concept: with the three, the fourth is free.
    sets: Math.round(MV_MAX.sets * (OTHER_SET + (1 - OTHER_SET) * Math.min(1, loved / 3))),
    cast: Math.round(MV_MAX.cast * mean(scenes.map((x) => mean(x.cast.map((id) => Math.max(0, (who(id)?.attrs[SET[x.set].attr] ?? 0) - CAST_FROM) / (100 - CAST_FROM)))))),
    takes: Math.round(MV_MAX.takes * mean(scenes.map((x) => TAKE_POINTS[x.take.mark]))),
    order: Math.round(MV_MAX.order * mean(scenes.map((x, i) => momentFit(x, MOMENTS[i])))),
    everyone: Math.round(MV_MAX.everyone * (seven.filter((t) => seen.has(t.id)).length / Math.max(1, seven.length))),
    budget: MV[budget].points,
  };
  const score = MV_PIECES.reduce((n, p) => n + pieces[p], 0);
  return { score, grade: stageGrade(score), pieces };
}

/** What the snow scene is worth, once in a video and never past 100. */
export const SNOW_POINTS = 4;
/** They filmed in the snow (in place). */
export function addSnow(s: GameState) {
  const v = mvOf(s);
  if (!v || v.snow) return;
  v.snow = Math.min(SNOW_POINTS, 100 - v.score);
  v.score += v.snow;
  v.grade = stageGrade(v.score);
}

/* ---------- The shoot ---------- */

/** The one the camera is on in the take: the first of the scene. The place says which attribute holds the moment longer. */
export const takeLevel = (s: GameState, scene: Pick<ScenePlan, "set" | "cast">) => s.trainees.find((t) => t.id === scene.cast[0])?.attrs[SET[scene.set].attr] ?? 50;
/** When her face is right in the take of a scene (0 to 3). `again`: how many times it was already filmed. The same scene always has the same takes. */
export const mvTake = (s: GameState, scene: number, again = 0): TakePlan => planTakes(Math.floor(roadDice(s, `mv:${scene}:${again}`)() * 2 ** 31))[scene || again ? 1 + ((scene + again) % 2) : 0];
/** "Leave it to the crew": a good take, like in the introduction videos. */
export const mvAuto = (s: GameState, scene: number): Take => autoTakes([mvTake(s, scene)])[0];

/** The camera that brings each moment to life when more than one does. */
const HABIT: Record<Moment, Camera[]> = { opening: ["track", "push", "orbit"], chorus: ["orbit", "track", "push"], bridge: ["push", "track", "orbit"], finale: ["track", "orbit", "push"] };
/** How many of them in each moment of the plan of the house. The chorus is for the seven, so everybody is in the video. */
const HOUSE_CAST: Record<Moment, number> = { opening: 2, chorus: 7, bridge: 1, finale: 3 };
/** Whoever sings that moment is worth this much more in the plan of the house: the mouth that moves is the one that is heard. */
const SINGS = 12;
/** A good plan for the four scenes, in the order of the moments: the three places of the concept and one more, all seven in it, and a different one in front of each camera. */
export function suggestScenes(s: GameState): ScenePlan[] {
  const { concept, single } = debutWork(s), seven = theSeven(s), loved: readonly MvSet[] = CONCEPT_SETS[concept ?? "elegant"], parts = single?.voices.parts;
  const singer: Record<Moment, string | undefined> = { opening: parts?.opening, chorus: parts?.chorus, bridge: parts?.bridge, finale: parts?.killing };
  const camera = (set: MvSet, m: Moment) => HABIT[m].reduce((a, b) => (momentFit({ set, camera: b }, m) > momentFit({ set, camera: a }, m) ? b : a));
  const level = (id: string, set: MvSet) => seven.find((t) => t.id === id)!.attrs[SET[set].attr];
  const orders = (list: readonly MvSet[]): MvSet[][] => (list.length < 2 ? [[...list]] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));
  let best: { value: number; scenes: ScenePlan[] } | null = null;
  for (const extra of SETS.filter((x) => !loved.includes(x))) for (const order of orders([...loved, extra])) {
    const front = new Set<string>();
    let value = 0;
    const scenes = MOMENTS.map((m, i): ScenePlan => {
      const set = order[i], want = (id: string) => level(id, set) + (singer[m] === id ? SINGS : 0) - (front.has(id) ? 100 : 0);
      const cast = seven.map((t) => t.id).sort((a, b) => want(b) - want(a)).slice(0, HOUSE_CAST[m]);
      if (cast[0]) front.add(cast[0]);
      const scene = { set, cast, camera: camera(set, m) };
      value += (MV_MAX.order * momentFit(scene, m) + (MV_MAX.cast * mean(cast.map((id) => level(id, set)))) / (100 - CAST_FROM)) / MOMENTS.length;
      return scene;
    });
    if (!best || value > best.value + 1e-9) best = { value, scenes };
  }
  return best!.scenes;
}

/** Everybody has to be in the agency on the day of the shoot, with some energy. */
export const shootBlock = (s: GameState): { away: Trainee[]; tired: Trainee[]; open: boolean } => {
  const seven = theSeven(s), away = seven.filter((t) => t.activity.kind === "job"), tired = seven.filter((t) => t.activity.kind !== "job" && t.energy < SHOOT.minEnergy);
  return { away, tired, open: mvStep(s) === "free" && seven.length > 0 && !away.length && !tired.length };
};
/** Four scenes, four different places, one, two, three or all seven of them in each. */
export const scenesReady = (s: GameState, scenes: readonly Partial<MvScene>[]): scenes is MvScene[] => {
  const ids = theSeven(s).map((t) => t.id);
  return scenes.length === SCENES && new Set(scenes.map((x) => x.set)).size === SCENES
    && scenes.every((x) => x.set && SET[x.set] && x.camera && x.take && x.cast && (CAST_SIZES as readonly number[]).includes(x.cast.length) && new Set(x.cast).size === x.cast.length && x.cast.every((id) => ids.includes(id)));
};

/** The end of the shoot: paid now, and the four scenes go to the editing room in this order. */
export function shootVideo(state: GameState, plan: { scenes: MvScene[]; budget: MvBudget }): GameState {
  const cost = mvCost(state, plan.budget);
  if (!shootBlock(state).open || state.money < cost || !scenesReady(state, plan.scenes)) return state;
  const next = clone(state), seven = theSeven(next), scenes = plan.scenes.map(({ set, cast, camera, take }) => ({ set, cast: [...cast], camera, take: { ...take } })), { score, grade, pieces } = mvResult(next, scenes, plan.budget);
  next.money -= cost;
  for (const t of seven) t.energy = Math.max(0, t.energy - SHOOT.energy);
  const single = debutWork(next).single!;
  // It can't be finished before the song is.
  next.debutRoom!.video = { budget: plan.budget, scenes, startDay: next.day, readyDay: Math.max(next.day + MV[plan.budget].days, single.readyDay), score, grade, pieces };
  next.log.unshift({ day: next.day, key: "logMvShoot", vars: { cost } });
  const star = seven.find((t) => t.id === scenes[1].cast[0])!;
  remember(next, "mvSet", [star, ...seven.filter((t) => t !== star)], { set: scenes[1].set, ...(debutWork(next).concept ? { concept: debutWork(next).concept! } : {}) });
  tellMvShoot(next, seven, scenes.filter((x) => x.cast.length === 1).map((x) => x.cast[0]));
  return next;
}

/** What this part does when a new day starts (in place). Returns the news. */
export function mvDay(s: GameState): DayEvent[] {
  const v = mvOf(s);
  if (!v || v.readyDay !== s.day) return [];
  s.log.unshift({ day: s.day, key: "logMvReady", vars: { grade: v.grade } });
  tellMv(s, "mvReady", theSeven(s));
  return [{ key: "eventMvReady" }];
}
/** The first time the seven watch it (the button of the premiere). */
export function watchVideo(state: GameState): GameState {
  if (mvStep(state) !== "ready" || mvOf(state)!.watched) return state;
  const next = clone(state);
  next.debutRoom!.video!.watched = true;
  return next;
}
