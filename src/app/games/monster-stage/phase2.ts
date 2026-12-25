/**
 * Fase 2 (Debut), package 5: the story. When each dated scene of content/phase2-scenes.ts plays, what a choice does
 * beyond numbers, and the end of the Fase. Texts and effects are data; the scenes are opened and closed by plot.ts.
 * Nothing here runs before the seven are chosen.
 */

import { sceneEchoKey } from "./content/fan-echoes.ts";
import { PHASE2_SCENES, PHASE2_SCENE_IDS, type Phase2SceneId } from "./content/phase2-scenes.ts";
import { theSeven } from "./debut.ts";
import { ATTRS, dateOf, dayOf, reserveIds, type GameState } from "./engine.ts";
import { debutOf } from "./final.ts";
import { pinPost } from "./fanwall.ts";
import { isDebuted, launchOf, nightIsSure, phase2Goals } from "./launch.ts";
import { remember, type MemoryId } from "./memories.ts";
import { addSnow, mvStep } from "./mv.ts";
import { noteGroupChat, notePhone, tellMeeting } from "./phone.ts";
import { SCENE_WINDOW, evalPending, lastDayOfMonth, openPlot, plotOf, sceneDone, type SceneNow } from "./plot.ts";
import { PROMO_WEEKS, noctyraOut, promoOf, stagesDone, trophies } from "./promo.ts";
import { roadDice } from "./road.ts";

/** The advance of the distributor (scene `contract`): the share of the sales of the single it keeps, and until when. */
export type Deal = { share: number; until: number };
/** `months`: how many sales (every 1st) are shared, counted from the release: that is what makes the advance cost something. */
export const DEAL = { share: 0.5, months: 6 } as const;
/** The day of the last sale that is shared, for a single that comes out on `day`. */
export function dealEnd(day: number): number {
  let end = day;
  for (let n = 0; n < DEAL.months; n += 1) do end += 1; while (dateOf(end).getUTCDate() !== 1);
  return end;
}
/** 31 March 2024: BABYMONS7ER comes out the day after. A literal: this file is read while engine.ts is still loading. */
export const LAST_DAY = 547;
/** Days of life after the debut before the Fase can end. */
export const PHASE2_DAYS = 56;

/** The day of a scene in this save. */
export function phase2SceneDay(s: GameState, id: Phase2SceneId): number {
  const { date, when } = PHASE2_SCENES[id], debut = debutOf(s);
  if (!when || !debut) return dayOf(date);
  if (when === "plan") return debut.day + 1;
  return "before" in when ? debut.date - when.before : (launchOf(s)?.day ?? debut.date) + when.after;
}
/** Scenes that belong to one day: they play on it or never, so on that day they come before the ones that can wait. */
const ONE_DAY: Phase2SceneId[] = ["secretFriend", "firstSun", "firstSunSeven", "seollal", "halfHour", "firstWin", "yearHalf", "yearHalfLate"];

function fits(s: GameState, id: Phase2SceneId): boolean {
  const reserves = reserveIds(s).length > 0, month = dateOf(s.day).getUTCMonth(), ends = phase2Ends(s);
  switch (id) {
    case "morningAfter": return s.day === dayOf("2023-11-27");
    case "morningAfterLate": return s.day !== dayOf("2023-11-27") && !sceneDone(s, "morningAfter");
    case "contract": return !isDebuted(s);
    case "secretFriend": return !isDebuted(s);
    case "firstSun": return reserves;
    case "firstSunSeven": return !reserves;
    case "snowShoot": return !isDebuted(s) && ["editing", "ready"].includes(mvStep(s)) && (month === 11 || month < 2);
    case "lateCostume": return !isDebuted(s);
    case "halfHour": return nightIsSure(s) && debutOf(s)!.date === s.day + 1;
    // The night of the debut has enough in it.
    case "seollal": return isDebuted(s) && launchOf(s)!.day < s.day;
    case "balladNight": case "tourTalk": return isDebuted(s);
    case "batterCover": return !isDebuted(s);
    case "corridor": return noctyraOut(s) && stagesDone(s) > 1;
    case "firstWin": return trophies(s).length === 1 && trophies(s)[0].day === s.day;
    case "firstFan": return !trophies(s).length && (promoOf(s)?.week ?? 0) > PROMO_WEEKS;
    case "yearHalf": return ends && s.day === LAST_DAY;
    case "yearHalfLate": return ends && s.day !== LAST_DAY;
  }
}
/** The four goals are done, and it is the last day of a month, eight weeks after the debut at the earliest. */
const phase2Ends = (s: GameState) => isDebuted(s) && !phase2Over(s) && lastDayOfMonth(s.day) && s.day >= launchOf(s)!.day + PHASE2_DAYS && phase2Goals(s).every((g) => g.done);
/** The next evening the Fase can end, today included, when every goal is done by then: the card of the goals says it. Null before the debut and after the end. */
export function phase2EndDay(s: GameState): number | null {
  if (!isDebuted(s) || phase2Over(s)) return null;
  let day = Math.max(s.day, launchOf(s)!.day + PHASE2_DAYS);
  // The evening of today is already over when the player is in the agency.
  if (day === s.day) day += 1;
  while (!lastDayOfMonth(day)) day += 1;
  return day;
}
/** The scene of Fase 2 that should play today, if any. */
export function duePhase2Scene(s: GameState): Phase2SceneId | null {
  if (!debutOf(s) || !theSeven(s).length || phase2Over(s)) return null;
  const since = plotOf(s).since;
  const due = PHASE2_SCENE_IDS.filter((id) => {
    if (sceneDone(s, id)) return false;
    // No fixed date: the first trophy, and the end of a later month.
    if (id === "firstWin" || id === "yearHalfLate") return fits(s, id);
    const day = phase2SceneDay(s, id);
    return s.day >= day && s.day < day + (ONE_DAY.includes(id) ? 1 : SCENE_WINDOW) && day >= since && fits(s, id);
  });
  return due.find((id) => ONE_DAY.includes(id)) ?? due[0] ?? null;
}
/** Another scene that is only for today (a trophy on the last evening of the Fase, the morning after the choice on New Year's Day): it comes right after the one that ended. */
export const sceneTonight = (s: GameState): Phase2SceneId | null => { const id = duePhase2Scene(s); return id && (ONE_DAY.includes(id) || (id === "morningAfterLate" && s.day === debutOf(s)!.day + 1)) ? id : null; };
/** Who talks in a scene of Fase 2: always two of the seven. On the eve of the debut, the leader first. */
export function phase2Cast(s: GameState, id: Phase2SceneId) {
  const dice = roadDice(s, `scene:${id}:${s.day}`), mixed = theSeven(s).map((t) => ({ t, x: dice() })).sort((a, b) => a.x - b.x).map((e) => e.t);
  const leader = id === "halfHour" ? mixed.find((t) => t.id === debutOf(s)?.cast.find((p) => p.position === "leader")?.id) : undefined;
  return leader ? [leader, ...mixed.filter((t) => t !== leader)] : mixed;
}
/** Only the seven are there: "everybody" in the effects means them. In the other scenes, the whole house. */
const JUST_SEVEN: Phase2SceneId[] = ["snowShoot", "halfHour", "corridor", "batterCover", "balladNight", "tourTalk"];
export const sceneCrowd = (s: GameState, id: Phase2SceneId): string[] | undefined => (JUST_SEVEN.includes(id) ? theSeven(s).map((t) => t.id) : undefined);

/** The promise to the reserves (firstSun). */
const PROMISE = { mood: 10, learn: 2, seven: -3 } as const;
/** Scenes that become a photo: with that choice, or with any (null). */
const PHOTO: Partial<Record<Phase2SceneId, [MemoryId, 0 | 1 | null]>> = {
  secretFriend: ["secretFriend", 0], firstSun: ["firstSun", null], firstSunSeven: ["firstSun", null], snowShoot: ["snowShoot", 0], lateCostume: ["sewingNight", 0], seollal: ["seollal", 0], corridor: ["corridor", 0],
  yearHalf: ["officialPhoto", null], yearHalfLate: ["officialPhoto", null],
};
/** What a number can't say, the photo and who writes about it, in place. Called by plot.ts when the scene ends. */
export function applyPhase2Rule(s: GameState, now: SceneNow, choice?: 0 | 1) {
  const plot = openPlot(s), id = now.id as Phase2SceneId, seven = theSeven(s), photo = PHOTO[id];
  if (photo && (photo[1] === null || photo[1] === choice)) { const first = seven.find((t) => t.id === now.t?.id); remember(s, photo[0], id.startsWith("yearHalf") || !first ? seven : [first, ...seven.filter((t) => t !== first)]); }
  if (id === "contract" && choice === 0) {
    // Written again on the night of the debut, in case the date moves.
    plot.deal = { share: DEAL.share, until: dealEnd(debutOf(s)?.date ?? s.day) };
    s.log.unshift({ day: s.day, key: "logDeal" });
  }
  if (id === "firstSun" && choice === 1) {
    const ids = reserveIds(s), reserves = s.trainees.filter((t) => ids.includes(t.id));
    for (const t of reserves) {
      const weak = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));
      t.mood = Math.min(100, t.mood + PROMISE.mood);
      t.attrs[weak] = Math.round(Math.min(100, t.attrs[weak] + PROMISE.learn) * 10) / 10;
    }
    for (const t of seven) t.mood = Math.max(0, t.mood + PROMISE.seven);
    if (reserves.length) notePhone(s, { trigger: "reservePromise", traineeId: reserves[Math.floor(roadDice(s, "promise")() * reserves.length)].id });
  }
  if (id === "snowShoot" && choice === 0) { addSnow(s); tellMeeting(s, "snowShoot", seven); }
  if (id === "batterCover") noteGroupChat(s, "coverGroup");
  // What a fan posted at the end of the scene is on the wall too, from the debut on.
  const echo = isDebuted(s) ? sceneEchoKey(id, choice) : null;
  if (echo) pinPost(s, { topic: "echo", tone: "love", vars: { echo } });
  if (id === "balladNight") { noteGroupChat(s, "balladGroup"); if (choice === 0) pinPost(s, { topic: "cover", tone: "love", vars: { cover: "ballad" } }); }
  if (id === "secretFriend") noteGroupChat(s, "christmasGroup");
  if (id === "seollal") noteGroupChat(s, "seollalGroup");
  if (id === "yearHalf" || id === "yearHalfLate") {
    plot.phase2Over = s.day;
    s.log.unshift({ day: s.day, key: "logPhase2Done" });
    noteGroupChat(s, "phase2Group");
    tellMeeting(s, "phase2Done", seven);
  }
}
/** The day the Fase ended in this save, or null. */
export const phase2Over = (s: GameState) => plotOf(s).phase2Over ?? null;
/** What stays with the agency from each sale of the single. */
export const saleShare = (s: Pick<GameState, "plot" | "day">) => { const deal = s.plot?.deal; return deal && s.day <= deal.until ? 1 - deal.share : 1; };
/** After the last screen of the Fase: the evaluation of the reserves, when it is still to be done today, or the agency. */
export const closePhase2 = (state: GameState): GameState => (state.step === "phase2-done" ? { ...state, step: evalPending(state) ? "eval-setup" : "hub" } : state);
