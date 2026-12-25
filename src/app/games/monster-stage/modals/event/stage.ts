import type { ChoiceEffect, PersonEffect } from "../../content/effects";
import type { SceneLine } from "../../content/phase1-scenes";
import { PHASE1_EVENTS } from "../../content/phase1-events";
import { PHASE2_EVENTS, isPhase2Event } from "../../content/phase2-events";
import { ATTRS, M, type GameState, type Trainee } from "../../engine";
import type { Expression } from "../../expressions";
import { isPhase1Event, type EventId } from "../../phase0";
import { harmonyOf } from "../../routine";

/** Where a trainee event happens, who is around and how they feel. Presentation only: the rules are in phase0.ts and content/phase1-events.ts. */

/** A painting of public/games/monster-stage and how the camera looks at it: from, to (0..1 of the width), zoom, height. */
export type Spot = { pic: string; look: [from: number, to: number, zoom: number, y?: number]; light: "day" | "lamp" | "night" | "cold" | "stage" };
const SPOT = {
  dorm: { pic: "rooms/dorm", look: [0.3, 0.55, 1.12, 0.5], light: "day" }, dormNight: { pic: "rooms/dorm-night", look: [0.55, 0.36, 1.14, 0.5], light: "lamp" },
  practice: { pic: "rooms/practice", look: [0.62, 0.42, 1.1, 0.5], light: "day" }, practiceNight: { pic: "rooms/practice-night", look: [0.4, 0.6, 1.14, 0.45], light: "night" },
  lobby: { pic: "rooms/lobby", look: [0.24, 0.48, 1.1, 0.5], light: "cold" }, rest: { pic: "rooms/rest-day", look: [0.35, 0.62, 1.08, 0.5], light: "day" },
  restNight: { pic: "rooms/rest-night", look: [0.4, 0.62, 1.08, 0.5], light: "lamp" }, cafe: { pic: "rooms/cafe", look: [0.3, 0.6, 1.08, 0.5], light: "day" },
  cafeNight: { pic: "rooms/cafe-night", look: [0.35, 0.65, 1.1, 0.5], light: "lamp" }, vocal: { pic: "rooms/vocal", look: [0.35, 0.6, 1.1, 0.6], light: "day" },
  booth: { pic: "rooms/studio", look: [0.4, 0.62, 1.1, 0.5], light: "stage" }, street: { pic: "rooms/street", look: [0.4, 0.58, 1.06, 0.62], light: "day" },
  office: { pic: "rooms/office", look: [0.42, 0.62, 1.1, 0.5], light: "day" }, officeNight: { pic: "rooms/office-night", look: [0.44, 0.64, 1.12, 0.45], light: "night" },
  dressing: { pic: "bg/dressing", look: [0.4, 0.6, 1.1, 0.5], light: "stage" }, streetNight: { pic: "rooms/street-night", look: [0.4, 0.58, 1.06, 0.62], light: "lamp" },
  rain: { pic: "bg/street", look: [0.76, 0.62, 1.1, 0.5], light: "cold" }, attic: { pic: "bg/studio", look: [0.6, 0.42, 1.1, 0.5], light: "stage" },
} satisfies Record<string, Spot>;
type SpotId = keyof typeof SPOT;

type Mood2 = [t: Expression, o?: Expression];
type Direction = {
  /** The place of the question and the place of each answer (left out: the same). */
  at: [now: SpotId, a?: SpotId, b?: SpotId];
  now: Mood2; after: [Mood2, Mood2];
  /** The rest of the house stands behind, with this face: before, and after each answer. */
  crew?: [Expression, Expression, Expression];
  /** Somebody who is there from the start without saying a word. */
  there?: "rival" | "dance" | "mentor";
  /** She keeps this face even when she raises her voice. */
  keep?: true;
};

/** Read from the texts: "she's fine" with a cold, the silence when the teacher is at the door, who lost the hoodie. */
export const DIRECTION: Record<EventId, Direction> = {
  homesick: { at: ["dormNight", "dorm", "practice"], now: ["sad"], after: [["happy"], ["sad"]] },
  solo: { at: ["vocal"], now: ["normal", "sad"], after: [["excited", "sad"], ["happy", "happy"]] },
  cover: { at: ["office", "booth", "dormNight"], now: ["excited"], after: [["excited"], ["sad"]] },
  cold: { at: ["lobby", "dorm", "practice"], now: ["tired"], after: [["tired"], ["tired"]], keep: true },
  birthday: { at: ["rest", "restNight", "restNight"], now: ["happy"], after: [["excited"], ["happy"]], crew: ["happy", "excited", "normal"] },
  scout: { at: ["street", "attic", "practice"], now: ["excited"], after: [["excited"], ["sad"]] },
  lateNight: { at: ["practiceNight", undefined, "dormNight"], now: ["tired"], after: [["excited"], ["sad"]] },
  chicken: { at: ["dormNight"], now: ["normal"], after: [["happy"], ["sad"]], crew: ["normal", "excited", "sad"] },
  fanLetter: { at: ["rest", "rest", "dormNight"], now: ["happy"], after: [["happy"], ["excited"]] },
  vanta: { at: ["rain"], now: ["sad"], after: [["sad"], ["happy"]], there: "rival" },
  languageClass: { at: ["restNight", "office", "restNight"], now: ["happy", "tired"], after: [["happy", "happy"], ["happy", "excited"]], crew: ["happy", "happy", "excited"] },
  cafeCook: { at: ["cafe", "cafeNight", "cafe"], now: ["excited"], after: [["happy"], ["happy"]], crew: ["normal", "happy", "happy"] },
  danceClub: { at: ["office", "attic", "practice"], now: ["excited"], after: [["excited"], ["normal"]] },
  pinkLaundry: { at: ["dorm", "practice", "dorm"], now: ["sad", "normal"], after: [["normal", "happy"], ["happy", "happy"]], crew: ["normal", "excited", "happy"] },
  bathroomLine: { at: ["dorm"], now: ["excited", "tired"], after: [["normal", "tired"], ["happy", "happy"]], crew: ["tired", "tired", "happy"] },
  bakeryCat: { at: ["practice", "practice", "street"], now: ["happy"], after: [["excited"], ["sad"]], crew: ["happy", "happy", "normal"] },
  impression: { at: ["practice"], now: ["normal"], after: [["happy"], ["tired"]], crew: ["sad", "excited", "normal"], there: "dance" },
  missingHoodie: { at: ["cafe", "dorm", "rest"], now: ["normal", "sad"], after: [["happy", "happy"], ["happy", "excited"]] },
  // After the debut: the seven only.
  firstLetter: { at: ["rest", "dormNight", "restNight"], now: ["happy"], after: [["happy"], ["happy"]], crew: ["happy", "normal", "happy"] },
  songInStore: { at: ["street"], now: ["excited"], after: [["excited"], ["happy"]] },
  vanWindow: { at: ["street", "streetNight", "streetNight"], now: ["normal", "normal"], after: [["happy", "happy"], ["happy", "happy"]] },
  nameTag: { at: ["dressing"], now: ["normal"], after: [["excited"], ["happy"]], crew: ["normal", "happy", "excited"] },
  teachReserve: { at: ["lobby", "practice", "dormNight"], now: ["normal"], after: [["happy"], ["tired"]] },
  dishDuty: { at: ["cafe", "cafeNight", "cafe"], now: ["normal", "normal"], after: [["tired", "happy"], ["happy", "happy"]], crew: ["normal", "tired", "happy"] },
  kitchenLive: { at: ["cafeNight", "cafeNight", "dormNight"], now: ["excited"], after: [["excited"], ["sad"]] },
  melodyAtTwo: { at: ["dormNight", "dormNight", "rest"], now: ["excited", "excited"], after: [["happy", "happy"], ["tired", "tired"]] },
  posterOnWall: { at: ["street", "street", "streetNight"], now: ["excited"], after: [["happy"], ["sad"]], crew: ["happy", "excited", "normal"] },
  oldShoes: { at: ["practice", "practice", "dormNight"], now: ["normal"], after: [["excited"], ["happy"]] },
};
/** Does this event have a second trainee in its story? The save always names one. */
export const usesOther = (id: EventId) => (isPhase2Event(id) ? Boolean(PHASE2_EVENTS[id].other) : isPhase1Event(id) ? Boolean(PHASE1_EVENTS[id].other) : id === "solo");
/** The kitchen before the works, when it still is. */
export const spotOf = (id: EventId, choice: 0 | 1 | null, oldKitchen: boolean): Spot => {
  const { at } = DIRECTION[id], key = (choice === null ? at[0] : at[choice + 1]) ?? at[0], spot: Spot = SPOT[key];
  return oldKitchen && key === "cafe" ? { ...spot, pic: "rooms/cafe-old" } : spot;
};

const LOW: Expression[] = ["sad", "tired"];
/** The face on a line: a shout, a question or a line that trails off changes the heart of the moment. */
export function faceOn(id: EventId, base: Expression, line: SceneLine | undefined, speaks: boolean): Expression {
  if (!speaks || !line || DIRECTION[id].keep) return base;
  if (/!/.test(line[1]) || /[A-ZÀ-Ý]{4,}/.test(line[1])) return "excited";
  if (/^\s*(\.\.\.|…)/.test(line[1])) return LOW.includes(base) ? base : "normal";
  return base;
}

const round = (n: number) => Math.round(n * 10) / 10;
const person = (a: Trainee, b: Trainee | undefined): PersonEffect | null => {
  if (!b) return null;
  const attrs = Object.fromEntries(ATTRS.map((k) => [k, round(b.attrs[k] - a.attrs[k])]).filter(([, n]) => n));
  const mood = Math.round(b.mood - a.mood), energy = Math.round(b.energy - a.energy);
  return mood || energy || Object.keys(attrs).length ? { ...(mood ? { mood } : {}), ...(energy ? { energy } : {}), ...(Object.keys(attrs).length ? { attrs } : {}) } : null;
};

/**
 * What the answer did, for the chips. The new events declare it; the old ones are pure functions, so the game before
 * and after says it. Nothing is changed here.
 */
export function effectOf(before: GameState, after: GameState, choice: 0 | 1): ChoiceEffect {
  const ev = before.event!, id = ev.id as EventId;
  if (isPhase2Event(id)) return PHASE2_EVENTS[id].effects[choice];
  if (isPhase1Event(id)) return PHASE1_EVENTS[id].effects[choice];
  const of = (t: Trainee) => person(t, after.trainees.find((x) => x.id === t.id));
  const t = before.trainees.find((x) => x.id === ev.traineeId)!, o = usesOther(id) ? before.trainees.find((x) => x.id === ev.otherId) : undefined;
  const mine = of(t), hers = o ? of(o) : null, rest = before.trainees.filter((x) => x.id !== t.id && x.id !== o?.id).map(of), typical = rest.find(Boolean) ?? null;
  const same = rest.length > 0 && typical && JSON.stringify(typical) === JSON.stringify(mine);
  const kindOf = (g: GameState) => g.trainees.find((x) => x.id === t.id)?.activity.kind;
  return {
    money: round((after.money - before.money) / M), fame: Math.round(after.fame - before.fame), fans: Math.round(after.fans - before.fans), harmony: Math.round(harmonyOf(after) - harmonyOf(before)),
    ...(same ? { all: mine! } : { ...(mine ? { t: mine } : {}), ...(hers ? { o: hers } : {}), ...(typical ? { others: typical } : {}) }),
    ...(kindOf(after) === "rest" && kindOf(before) !== "rest" ? { skipDay: "t" as const } : {}),
  };
}
