/**
 * Memory album (package P3): moments of this save that became a photo. The photo is composed on
 * screen (memories/MemoryPhoto.tsx) from the room, the faces and the caption, so the save keeps only
 * who was there and when. The rules never read a memory: losing one changes nothing in the game.
 */

import { CHEMISTRY, STAFF_CANDIDATES, chemistryOf } from "./content/facilities-copy.ts";
import { NEWS_DAY, RANKS, dateOf, traitsOf, type GameState, type Rank, type Trainee } from "./engine.ts";
import { faceOf } from "./face.ts";
import { STAFF_LEVEL, hasRoom, staffName, type StaffId, type WorkId } from "./facilities.ts";
import { SHOWCASE_DAY } from "./phase0.ts";
import { harmonyOf } from "./routine.ts";

export const MEMORY_IDS = [
  // Fase 0
  "opening", "firstThree", "firstJob", "firstStreet", "firstClick", "birthday", "lateNight", "vanta", "cafeOpen",
  "streetTop", "fullHouse", "christmas", "showcase", "showcaseTop", "newsDay",
  // Fase 1
  "newYear", "firstEval", "traineeOfMonth", "evalTop", "firstStaff", "staffStayed", "studioOpen", "dormOpen", "practiceOpen",
  "harmonyHigh", "fans3000",
  // The road to the debut (P4)
  "firstVideo", "allVideos", "recording", "songOut", "fandom",
  // Story and final evaluation (P5)
  "blossoms", "fair", "radio", "finalNight", "ourSeven",
  // Fase 2 (debut.ts)
  "concept", "firstRehearsal", "mvSet", "countdown", "midnight", "firstStage",
  // The promotion weeks (promo.ts)
  "firstShow", "trophy", "signing",
  // The story of Fase 2 and the fan club (phase2.ts, meeting.ts)
  "secretFriend", "firstSun", "snowShoot", "sewingNight", "seollal", "corridor", "fanMeeting", "officialPhoto",
] as const;
export type MemoryId = (typeof MEMORY_IDS)[number];

/** Name and face are copied: she may leave the agency, the photo stays. */
export type MemoryPerson = { id: string; name: string; face: number };

export type Memory = {
  id: MemoryId;
  day: number;
  /** Who is in the photo, the main one first. At most 7. Empty: only Han Seol or the place. */
  cast: MemoryPerson[];
  /**
   * Small facts for the caption, raw: grade, song, client (number of the company in copy.clients) and kind of the
   * job, staff (StaffId), and choice ("stayed" | "left") for Vanta.
   */
  vars?: Record<string, string | number>;
  /** False until the player saw it: drives the small photo that pops up and the "new" mark. */
  seen: boolean;
};

/** People who fit in one photo. */
export const PHOTO_MAX = 7;
export const HARMONY_HIGH = 80;
export const FANS_GOAL = 3000;

/** Adds a memory once per save. Changes `next` in place. `cast`: also people already copied, who may have left. */
export function remember(next: GameState, id: MemoryId, cast: (Trainee | MemoryPerson)[], vars?: Memory["vars"]): void {
  if (next.memories?.some((m) => m.id === id)) return;
  next.memories = [...(next.memories ?? []), { id, day: next.day, cast: photo(cast), ...(vars ? { vars } : {}), seen: false }];
}

const photo = (cast: (Trainee | MemoryPerson)[]): MemoryPerson[] => cast.slice(0, PHOTO_MAX).map((t) => ({ id: t.id, name: t.name, face: "look" in t ? faceOf(t.look) : t.face }));
export const isTop = (grade: Rank) => RANKS.indexOf(grade) >= RANKS.indexOf("S");
/** The whole house, whoever is here for longer first. */
const house = (s: GameState) => [...s.trainees].sort((a, b) => a.joinedDay - b.joinedDay);
const practiceDone = (s: GameState) => (["practice-vocal", "practice-dance", "practice-rap"] as WorkId[]).every((id) => hasRoom(s, id));

/* ------------------------------------------------------------------ */
/* Moments (called by the rules, in place)                             */
/* ------------------------------------------------------------------ */

const CHRISTMAS = (day: number) => { const d = dateOf(day); return d.getUTCMonth() === 11 && d.getUTCDate() === 25; };
const NEW_YEAR = (day: number) => { const d = dateOf(day); return d.getUTCMonth() === 0 && d.getUTCDate() === 1; };

/** Dates and numbers, looked at once at the end of each day. */
export function memoryDay(s: GameState) {
  if (CHRISTMAS(s.day) && s.trainees.length >= 3) remember(s, "christmas", house(s));
  if (NEW_YEAR(s.day) && s.trainees.length) remember(s, "newYear", house(s));
  if (s.day === NEWS_DAY) remember(s, "newsDay", house(s));
  if (harmonyOf(s) >= HARMONY_HIGH) remember(s, "harmonyHigh", house(s));
  if (s.fans >= FANS_GOAL) remember(s, "fans3000", house(s));
}

/** People signed: the first three, and the day the house is full. */
export function rememberArrival(s: GameState, arrived: Trainee[], first: boolean) {
  if (first) remember(s, "firstThree", arrived);
  if (s.trainees.length >= PHOTO_MAX) remember(s, "fullHouse", house(s));
}

export function rememberStage(s: GameState, stage: "street" | "showcase", cast: Trainee[], grade: Rank, song: string) {
  remember(s, stage === "street" ? "firstStreet" : "showcase", cast, { grade, song });
  if (isTop(grade)) remember(s, stage === "street" ? "streetTop" : "showcaseTop", cast, { grade, song });
}

/** `order` and `grades` from the first place to the last; `grade` is the one of the whole group. */
export function rememberEvaluation(s: GameState, order: Trainee[], grades: Rank[], grade: Rank) {
  if (!order.length) return;
  remember(s, "firstEval", order.slice(0, 3), { grade });
  remember(s, "traineeOfMonth", order.slice(0, 1), { grade: grades[0] });
  if (isTop(grades[0])) remember(s, "evalTop", order.slice(0, 1), { grade: grades[0] });
}

export function rememberRoom(s: GameState, work: WorkId) {
  if (work === "cafe" || work === "studio" || work === "dorm") remember(s, `${work}Open`, house(s));
  else if (practiceDone(s)) remember(s, "practiceOpen", house(s));
}

/* ------------------------------------------------------------------ */
/* Saves from before the album                                         */
/* ------------------------------------------------------------------ */

/**
 * What an older save can prove, already marked as seen (runs once, in save.ts). A moment nobody can prove
 * (who sang in the first street stage, who left with Vanta) stays open: the next one of its kind takes the frame.
 */
export function backfillMemories(state: GameState): GameState {
  if (state.memories || (!state.trainees.length && state.day === 0)) return state;
  const s: GameState = { ...state, memories: [] };
  const here = (day: number) => house(s).filter((t) => t.joinedDay <= day);
  const find = (ids: string[]) => { const list = ids.map((id) => s.trainees.find((t) => t.id === id)); return list.every(Boolean) ? (list as Trainee[]) : []; };
  /** The oldest line of the diary with this key (the diary is newest first). */
  const line = (key: string, ok: (vars: Record<string, string | number>) => boolean = () => true) => s.log.findLast((e) => e.key === key && ok(e.vars ?? {}));
  const add = (id: MemoryId, day: number, cast: Trainee[] | null, vars?: Memory["vars"]) => { if (cast === null || cast.length) s.memories!.push({ id, day, cast: photo(cast ?? []), ...(vars ? { vars } : {}), seen: true }); };

  add("opening", 0, null);
  const three = s.trainees.filter((t) => t.batch === 1);
  if (three.length === 3) add("firstThree", three[0].joinedDay, three);
  const seventh = house(s)[PHOTO_MAX - 1];
  if (seventh) add("fullHouse", seventh.joinedDay, here(seventh.joinedDay));

  // The street keeps only the last stage: it proves the first one while there was just one.
  if (s.street) {
    const { times, day, grade, song, lineup } = s.street, top = line("logStreet", (v) => isTop(v.grade as Rank));
    if (times === 1) add("firstStreet", day, find(lineup), { grade, song });
    if (isTop(grade) && (times === 1 || top?.day === day)) add("streetTop", day, find(lineup), { grade, song });
  }
  if (s.showcase) {
    const { grade, song, lineup } = s.showcase, day = line("logShowcase")?.day ?? SHOWCASE_DAY;
    add("showcase", day, find(lineup), { grade, song });
    if (isTop(grade)) add("showcaseTop", day, find(lineup), { grade, song });
  }
  const couple = s.log.findLast((e) => {
    if (e.key !== "logSession") return false;
    const [a, b] = pairOf(s, e.vars), id = a && b ? chemistryOf(traitsOf(a), traitsOf(b)) : null;
    return id !== null && CHEMISTRY[id].kind === "click";
  });
  if (couple) add("firstClick", couple.day, pairOf(s, couple.vars) as Trainee[]);
  const [born] = Object.entries(s.birthdays ?? {}).filter(([id]) => !(s.event?.id === "birthday" && s.event.traineeId === id)).sort((a, b) => a[1] - b[1]);
  if (born) add("birthday", born[1], find([born[0]]));
  const kept = line("logVantaKept"), wanted = s.trainees.find((t) => t.name === kept?.vars?.name);
  if (kept && wanted) add("vanta", kept.day, [wanted], { choice: "stayed" });

  if (s.day >= NEWS_DAY) add("newsDay", NEWS_DAY, here(NEWS_DAY));
  for (let day = 0; day <= s.day; day += 1) {
    if (CHRISTMAS(day) && here(day).length >= 3 && !s.memories!.some((m) => m.id === "christmas")) add("christmas", day, here(day));
    if (NEW_YEAR(day) && !s.memories!.some((m) => m.id === "newYear")) add("newYear", day, here(day));
  }

  const evals = [...(s.evals ?? [])].reverse(), first = evals[0];
  if (first) {
    const places = [...first.entries].sort((a, b) => a.place - b.place);
    add("firstEval", first.day, find(places.slice(0, 3).map((e) => e.traineeId)), { grade: first.grade });
    if (places[0]) add("traineeOfMonth", first.day, find([places[0].traineeId]), { grade: places[0].grade });
  }
  const topEval = evals.find((r) => r.entries.some((e) => e.place === 1 && isTop(e.grade)));
  const star = topEval?.entries.find((e) => e.place === 1);
  if (topEval && star) add("evalTop", topEval.day, find([star.traineeId]), { grade: star.grade });

  const hired = line("logStaffHired"), person = (Object.keys(STAFF_CANDIDATES) as StaffId[]).find((id) => staffName(id) === hired?.vars?.name);
  if (hired && person) add("firstStaff", hired.day, null, { staff: person });
  // A raise is the only answer to Vanta that leaves a mark. With two calls nobody knows which one it was.
  const loyal = (s.staff ?? []).find((p) => p.salary > STAFF_LEVEL[STAFF_CANDIDATES[p.id].level].salary);
  if (loyal && s.poachCalls?.length === 1) add("staffStayed", s.poachCalls[0], null, { staff: loyal.id });
  const opened = (work: WorkId) => line("logWorkDone", (v) => v.work === work)?.day ?? s.day;
  for (const work of ["cafe", "studio", "dorm"] as const) if (hasRoom(s, work)) add(`${work}Open`, opened(work), here(opened(work)));
  if (practiceDone(s)) { const day = Math.max(...(["practice-vocal", "practice-dance", "practice-rap"] as WorkId[]).map(opened)); add("practiceOpen", day, here(day)); }
  if (harmonyOf(s) >= HARMONY_HIGH) add("harmonyHigh", s.day, house(s));
  if (s.fans >= FANS_GOAL) add("fans3000", s.day, house(s));

  s.memories!.sort((a, b) => a.day - b.day || MEMORY_IDS.indexOf(a.id) - MEMORY_IDS.indexOf(b.id));
  return s;
}
const pairOf = (s: GameState, vars: Record<string, string | number> = {}) => [vars.n, vars.o].map((name) => s.trainees.find((t) => t.name === name));

/* ------------------------------------------------------------------ */
/* Reading them                                                        */
/* ------------------------------------------------------------------ */

export const memoryOf = (state: GameState, id: MemoryId) => state.memories?.find((m) => m.id === id) ?? null;
/** The oldest one the player has not seen: they pop up one at a time. */
export const newMemory = (state: GameState) => state.memories?.find((m) => !m.seen) ?? null;

export function seeMemories(state: GameState, ids?: MemoryId[]): GameState {
  if (!state.memories?.some((m) => !m.seen && (!ids || ids.includes(m.id)))) return state;
  return { ...state, memories: state.memories.map((m) => (!ids || ids.includes(m.id) ? { ...m, seen: true } : m)) };
}
