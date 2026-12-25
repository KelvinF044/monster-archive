import type { Phase2EventId } from "../../content/phase2-events";
import { PHASE2_SCENE_IDS, PHASE2_SCENES, type Phase2SceneId } from "../../content/phase2-scenes";
import { theSeven, type Concept } from "../../debut";
import { clone, dateOf, dayOf, M, reserveIds, type GameState } from "../../engine";
import type { EventId } from "../../phase0";
import { faceOf } from "../../face";
import { launchOf } from "../../launch";
import { finishMeeting, finishMeetingGame, HALL_IDS, LETTERS, MEETING_GAMES, MEETING_SONGS, playMeetingSong, suggestedMeeting, type Hall, type Letter, type MeetingGame, type MeetingSong } from "../../meeting";
import type { Memory } from "../../memories";
import { phase2SceneDay } from "../../phase2";
import type { SceneDone, SceneNow } from "../../plot";
import { trophies } from "../../promo";
import { weekdayOf } from "../../routine";
import { promoGame } from "../fase-2-4/sample";

/** Sample games of the story and of the fan club meeting (never saved, never random). */
export type StoryOptions = {
  long?: boolean; fans?: number; money?: number; hall?: Hall; song?: MeetingSong; game?: MeetingGame; letter?: Letter; writer?: number; booked?: boolean; moved?: boolean;
  hits?: number; accuracy?: number; harmony?: number; alone?: boolean;
};
export type MeetingAt = "plan" | "hub" | "song" | "game" | "letter" | "result";
const isOf = <T extends string>(list: readonly T[], v: string | undefined) => list.find((x) => x === v);

/** The seven after six weeks of promotion. */
export function afterGame(concept: Concept, o: StoryOptions = {}): GameState {
  const g = promoGame("hub", concept, { week: 7, over: true, long: o.long, alone: o.alone });
  g.fans = o.fans ?? 58_400; g.money = (o.money ?? 74) * M;
  if (o.harmony !== undefined) g.harmony = o.harmony;
  return g;
}

export function meetingGame(at: MeetingAt, concept: Concept, o: StoryOptions = {}): GameState {
  let g = afterGame(concept, o);
  while (weekdayOf(g.day) !== (at === "plan" || at === "hub" ? 1 : 5)) g.day += 1;
  let date = g.day;
  while (weekdayOf(date) !== 5 || (date < g.day + 5 && (at === "plan" || at === "hub"))) date += 1;
  const idea = suggestedMeeting(g);
  g.debutRoom!.meeting = {
    date, seen: true, ...(o.moved ? { moved: 1 } : {}), booked: at === "plan" || at === "hub" ? Boolean(o.booked) : true,
    plan: { hall: isOf(HALL_IDS, o.hall) ?? idea.hall, song: isOf(MEETING_SONGS, o.song) ?? "single", game: isOf(MEETING_GAMES, o.game) ?? "quiz", letter: isOf(LETTERS, o.letter) ?? "road", writer: theSeven(g)[o.writer ?? 0].id },
  };
  if (at === "plan" || at === "hub") return g;
  g = { ...clone(g), step: "meeting" };
  if (at === "song") return g;
  g = playMeetingSong(g, o.accuracy === undefined ? undefined : { mode: "play", level: "normal", accuracy: o.accuracy, maxCombo: 60, perfect: 70, good: 20, miss: 4 });
  if (at === "game") return g;
  g = finishMeetingGame(g, o.hits);
  return at === "letter" ? g : finishMeeting(g);
}

/** The Saturday of the fan club inside a week of the promotion. */
export function weekGame(concept: Concept, o: StoryOptions = {}): GameState {
  const g = promoGame("hub", concept, { week: 8, long: o.long }), club = meetingGame("hub", concept, o), date = g.day - weekdayOf(g.day) + 5;
  g.debutRoom!.meeting = { ...club.debutRoom!.meeting!, date };
  return g;
}

const person = (g: GameState, i: number) => { const t = theSeven(g)[i % 7]; return { id: t.id, name: t.name, face: faceOf(t.look) }; };
/** A scene of the Fase on its own day, for a group that already lived everything before it. */
export function sceneNow(g: GameState, id: Phase2SceneId, k = PHASE2_SCENE_IDS.indexOf(id)): SceneNow {
  const launch = launchOf(g), day = id === "firstWin" ? trophies(g).at(-1)?.day ?? dayOf(PHASE2_SCENES[id].date) : phase2SceneDay(g, id);
  return { id, day: launch ? day : dayOf(PHASE2_SCENES[id].date), t: person(g, id === "halfHour" ? 0 : k + 1), o: person(g, k + 4) };
}
export function storyGame(id: Phase2SceneId, concept: Concept, o: StoryOptions = {}): GameState {
  const g = afterGame(concept, { ...o, alone: o.alone ?? id === "firstSunSeven" }), now = sceneNow(g, id);
  return { ...g, step: "scene", day: now.day, plot: { ...g.plot!, now } };
}
/** Every scene of the Fase, lived: for the diary. */
export function livedGame(concept: Concept, o: StoryOptions = {}): GameState {
  const g = afterGame(concept, o), ids = PHASE2_SCENE_IDS.filter((id) => !["morningAfterLate", "firstSunSeven", "firstFan", "yearHalfLate"].includes(id));
  const done = ids.map((id, i): SceneDone => ({ ...sceneNow(g, id), ...(PHASE2_SCENES[id].effects ? { choice: (i % 2) as 0 | 1, version: 0 } : {}) })).sort((a, b) => b.day - a.day);
  g.day = Math.max(g.day, dayOf("2024-03-31"));
  return { ...g, plot: { ...g.plot!, done: [...done, ...g.plot!.done] } };
}
export const PHASE2_PHOTOS = ["secretFriend", "firstSun", "snowShoot", "sewingNight", "seollal", "corridor", "fanMeeting", "officialPhoto"] as const;
export const photosOf = (g: GameState, concept: Concept): Memory[] => {
  const cast = theSeven(g).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) }));
  return PHASE2_PHOTOS.map((id, i) => ({ id, day: g.day - 90 + i * 11, seen: true, vars: { concept, grade: "S" }, cast: [...cast.slice(i % 3), ...cast.slice(0, i % 3)] }) as unknown as Memory);
};
export function doneGame(concept: Concept, o: StoryOptions = {}): GameState {
  let g = meetingGame("result", concept, o);
  g = { ...clone(g), step: "phase2-done", day: dayOf("2024-03-31") };
  const made = photosOf(g, concept); g.memories = [...made, ...(g.memories ?? []).filter((x) => !made.some((y) => y.id === x.id))];
  g.plot!.phase2Over = g.day;
  return g;
}
export function eventGame(id: Phase2EventId, concept: Concept, o: StoryOptions = {}): GameState {
  const g = afterGame(concept, o), seven = theSeven(g), k = 2;
  while (dateOf(g.day).getUTCDay() !== 3) g.day += 1;
  return { ...g, event: { id: id as unknown as EventId, traineeId: seven[k].id, otherId: seven[k + 3].id, day: g.day } };
}
export const hasReserves = (g: GameState) => reserveIds(g).length > 0;
