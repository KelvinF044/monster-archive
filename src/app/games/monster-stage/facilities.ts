/**
 * Package P2, building and team: renovations and the four staff roles. Pure rules, no text
 * (texts: content/facilities-copy.ts, keys studio, dorm, cafe and practice; people by StaffId).
 */

import { RANKS, clone, dateOf, pick, rng, type DayEvent, type GameState, type Rank, type TeacherRole, type Trainee } from "./engine.ts";
import { STAFF_CANDIDATES, type StaffId } from "./content/facilities-copy.ts";
import { remember, rememberRoom } from "./memories.ts";
import { noteGroupChat, tellRoom } from "./phone.ts";
import { hypeFans } from "./road.ts";
import { addHarmony, harmonyOf, weekdayOf } from "./routine.ts";
import { M } from "./units.ts";
import type { RoomId, StaffRole } from "./content/effects.ts";
import type { PoachChoice } from "./content/staff-poach.ts";

/* ------------------------------------------------------------------ */
/* Renovations                                                         */
/* ------------------------------------------------------------------ */

export type WorkId = "studio" | "dorm" | "cafe" | "practice-vocal" | "practice-dance" | "practice-rap";
export const WORKS: WorkId[] = ["cafe", "practice-dance", "practice-vocal", "practice-rap", "dorm", "studio"];

/**
 * Prices and days from the approved proposal, checked with scripts/monster-stage-sim.mjs (600 games per
 * style, days 0 to 273, seeds 1 and 3). By the end of June the balanced player finished 2.3 to 2.4 works,
 * has 1.9 people in the team and went broke in 3.5 to 3.7% of the games (3.0% without this package): the
 * café around day 40, the dorm around day 108. The dorm pays for itself in under 4 months, ₩17.5 mi of
 * allowance per month with 7 trainees. Cautious: 2.2 works, never broke. Spender: 1.3 works, 52 to 56% broke.
 */
export const WORK: Record<WorkId, { cost: number; days: number }> = {
  studio: { cost: 80 * M, days: 20 },
  dorm: { cost: 60 * M, days: 15 },
  cafe: { cost: 30 * M, days: 10 },
  "practice-vocal": { cost: 40 * M, days: 10 },
  "practice-dance": { cost: 40 * M, days: 10 },
  "practice-rap": { cost: 40 * M, days: 10 },
};
/** The café is the first goal and can start in Fase 0; everything else waits for Fase 1. */
export const CAFE_FIRST_DAY = 30;
/** A hot meal every day, and once a week a night together: mood for everybody, harmony for the group. */
export const CAFE = { mood: 1, nightWeekday: 4, nightMood: 3, nightHarmony: 0.5 } as const;
/** A real bed: rest gives this much more energy (the housing allowance also leaves the bills, see billsCost). */
export const DORM_REST = 1.5;

export type BuildingState = {
  /** Finished works. */
  done: WorkId[];
  /** One at a time. Opens on the morning of `endDay`. */
  now: { id: WorkId; startDay: number; endDay: number } | null;
  /** Just finished: the opening scene waits to be seen. */
  opening?: WorkId | null;
};
export const NO_BUILDING: BuildingState = { done: [], now: null };
export const buildingOf = (s: GameState): BuildingState => s.building ?? NO_BUILDING;
export const hasRoom = (s: GameState, id: WorkId) => buildingOf(s).done.includes(id);
export const textKey = (id: WorkId): RoomId => (id.startsWith("practice") ? "practice" : (id as RoomId));
export const practiceRoom = (id: WorkId): TeacherRole | null => (id.startsWith("practice-") ? (id.slice(9) as TeacherRole) : null);

export const ROOM_SEATS = { before: 4, after: 8 } as const;
export const roomSeats = (s: GameState, room: TeacherRole) => (hasRoom(s, `practice-${room}`) ? ROOM_SEATS.after : ROOM_SEATS.before);
/** During the works the room stays half open: people train there alone, not together. */
export const roomInWorks = (s: GameState, room: TeacherRole) => buildingOf(s).now?.id === `practice-${room}`;

export type WorkBlock = "done" | "running" | "busy" | "phase" | "money" | null;
/** Why this work cannot start now (null = it can). `money`: missing cash; `busy`: another work is running. */
export function workBlocked(s: GameState, id: WorkId): WorkBlock {
  const b = buildingOf(s);
  if (b.done.includes(id)) return "done";
  if (b.now?.id === id) return "running";
  if (!((s.phase ?? 0) >= 1 || (id === "cafe" && s.day >= CAFE_FIRST_DAY))) return "phase";
  if (b.now) return "busy";
  return s.money < WORK[id].cost ? "money" : null;
}

export function startWork(state: GameState, id: WorkId): GameState {
  if (workBlocked(state, id)) return state;
  const next = clone(state);
  next.money -= WORK[id].cost;
  next.log.unshift({ day: next.day, key: "logWorkStart", vars: { work: id } });
  next.building = { ...buildingOf(next), now: { id, startDay: next.day, endDay: next.day + WORK[id].days } };
  return next;
}

/** The player saw the opening scene of the new room. */
export function closeOpening(state: GameState): GameState {
  return { ...state, building: { ...buildingOf(state), opening: null } };
}

/** 0..1 and whole days left, for the building and the panel. */
export function workProgress(s: GameState) {
  const now = buildingOf(s).now;
  if (!now) return null;
  return { id: now.id, daysLeft: Math.max(0, now.endDay - s.day), progress: Math.min(1, Math.max(0, (s.day - now.startDay) / (now.endDay - now.startDay))) };
}

/* ------------------------------------------------------------------ */
/* Staff                                                               */
/* ------------------------------------------------------------------ */

export type { StaffId, StaffRole };
export type StaffMember = { id: StaffId; role: StaffRole; level: Rank; salary: number; hiredDay: number };
export const STAFF_ROLES: StaffRole[] = ["choreographer", "producer", "stylist", "social"];

/**
 * Monthly salary and how much of the role's effect each level gives. The hire costs one month in advance.
 * First draft C ₩3 mi, A ₩7 mi. In Fase 1 the agency already loses about ₩20 mi a month, so two people
 * at that price ended in debt; a beginner now costs the same as a teacher.
 */
export const STAFF_LEVEL: Record<Rank, { salary: number; power: number }> = {
  D: { salary: 1.2 * M, power: 0.4 }, C: { salary: 2 * M, power: 0.6 }, B: { salary: 3 * M, power: 0.8 },
  A: { salary: 5 * M, power: 1 }, S: { salary: 7.5 * M, power: 1.2 }, SS: { salary: 11 * M, power: 1.4 },
};
/** Full effect of each role at power 1. */
export const STAFF_EFFECT = {
  /** Points on dance evaluations and on dance stages. */
  choreographer: 6,
  /** Points on every stage score now; the pre-debut song uses it in P4. */
  producer: 3,
  /** Extra Visual when a model job checks if she fits, and extra pay. */
  stylist: 8,
  /** Extra fans from everything. */
  social: 0.25,
} as const;
/** Fame an experienced candidate asks for before joining a small agency. */
export const VETERAN_FAME = 30;
/** Loyal people grow: one level up after this many days in the agency (up to S), same salary. */
export const STAFF_GROWS = 90;

export const staffOf = (s: GameState): StaffMember[] => s.staff ?? [];
export const staffIn = (s: GameState, role: StaffRole) => staffOf(s).find((p) => p.role === role) ?? null;
export const staffOpen = (s: GameState) => (s.phase ?? 0) >= 1;
/** 0 when the seat is empty. */
export const staffPower = (s: GameState, role: StaffRole) => { const p = staffIn(s, role); return p ? STAFF_LEVEL[p.level].power * STAFF_EFFECT[role] : 0; };

export type StaffCandidate = { id: StaffId; role: StaffRole; level: Rank; salary: number; veteran: boolean; blocked: "phase" | "fame" | "money" | "gone" | null };
export function staffCandidates(s: GameState, role: StaffRole): StaffCandidate[] {
  return (Object.keys(STAFF_CANDIDATES) as StaffId[]).filter((id) => STAFF_CANDIDATES[id].role === role && staffIn(s, role)?.id !== id).map((id) => {
    const level: Rank = STAFF_CANDIDATES[id].level, { salary } = STAFF_LEVEL[level], veteran = RANKS.indexOf(level) >= RANKS.indexOf("B");
    const blocked = !staffOpen(s) ? "phase" : (s.staffGone ?? []).includes(id) ? "gone" : veteran && s.fame < VETERAN_FAME ? "fame" : s.money < salary ? "money" : null;
    return { id, role, level, salary, veteran, blocked };
  });
}

/** Hires (the first month is paid now) and replaces whoever was in that role. */
export function hireStaff(state: GameState, id: StaffId): GameState {
  const { role } = STAFF_CANDIDATES[id];
  const c = staffCandidates(state, role).find((x) => x.id === id);
  if (!c || c.blocked) return state;
  const next = clone(state);
  next.money -= c.salary;
  const before = staffIn(next, role);
  if (before) next.log.unshift({ day: next.day, key: "logStaffLeft", vars: { name: staffName(before.id) } });
  next.staff = [...staffOf(next).filter((p) => p.role !== role), { id, role, level: c.level, salary: c.salary, hiredDay: next.day }];
  next.log.unshift({ day: next.day, key: "logStaffHired", vars: { name: staffName(id) } });
  remember(next, "firstStaff", [], { staff: id });
  return next;
}

export function dismissStaff(state: GameState, role: StaffRole): GameState {
  if (!staffIn(state, role)) return state;
  const next = clone(state);
  removeStaff(next, role);
  return next;
}

export const staffName = (id: StaffId) => STAFF_CANDIDATES[id].name;

function removeStaff(s: GameState, role: StaffRole) {
  const person = staffIn(s, role);
  if (!person) return;
  s.staff = staffOf(s).filter((p) => p.role !== role);
  s.log.unshift({ day: s.day, key: "logStaffLeft", vars: { name: staffName(person.id) } });
}

/** Fans from anything the agency does, with whoever runs the social accounts and the people already waiting for the debut. */
export const fanGain = (s: GameState, fans: number) => Math.round(fans * (1 + staffPower(s, "social")) * hypeFans(s));

/* ------------------------------------------------------------------ */
/* Vanta wants someone from the team                                   */
/* ------------------------------------------------------------------ */

export type { PoachChoice };

export const POACH = {
  /** Nobody is worth stealing before showing what they can do. */
  minDays: 45,
  /** At most this many calls in Fase 1, with this many quiet days between them. */
  max: 2,
  every: 60,
  /** Chance per day while someone can be called: about a month and a half of waiting. */
  chance: 1 / 45,
  /** People who started here (level D or C) are easier to impress: called this many times more often. */
  beginner: 3,
  /** If nobody answers for this many days, Vanta gives up. */
  waits: 3,
  raise: 0.2,
  fame: 3,
  /** "talk": base chance, what a full year here adds, and what full harmony adds. */
  talk: { base: 0.25, year: 0.4, harmony: 0.4, max: 0.9 },
} as const;

/** Whoever got a raise has a reason not to pick up the phone again. */
const hadRaise = (p: StaffMember) => p.salary > STAFF_LEVEL[STAFF_CANDIDATES[p.id].level].salary;

/** Who Vanta is calling right now (null: nobody, or someone who is no longer in the team). The clock waits for the answer. */
export const poachedPerson = (s: GameState) => (s.poach ? staffOf(s).find((p) => p.id === s.poach?.staffId) ?? null : null);

export const raisedSalary = (p: StaffMember) => Math.round((p.salary * (1 + POACH.raise)) / (M / 10)) * (M / 10);

/** Chance that talking is enough: time in the agency and the mood of the house. */
export function talkChance(s: GameState, p: StaffMember) {
  const { base, year, harmony, max } = POACH.talk;
  return Math.min(max, base + Math.min(1, (s.day - p.hiredDay) / 365) * year + (harmonyOf(s) / 100) * harmony);
}

/** The bonus is paid now, so it needs the cash. The other three answers are always possible. */
export const poachBlocked = (s: GameState, choice: PoachChoice): "money" | null => {
  const p = poachedPerson(s);
  return choice === "bonus" && p && s.money < p.salary ? "money" : null;
};

/** The player's answer. A blocked choice changes nothing: the call is still waiting. */
export function answerPoach(state: GameState, choice: PoachChoice): { state: GameState; outcome: "stays" | "leaves" } {
  if (!poachedPerson(state)) return { state: state.poach ? { ...state, poach: null } : state, outcome: "stays" };
  if (poachBlocked(state, choice)) return { state, outcome: "stays" };
  const next = clone(state);
  const person = poachedPerson(next)!;
  next.poach = null;
  if (choice === "raise") person.salary = raisedSalary(person);
  if (choice === "bonus") next.money -= person.salary;
  if (choice === "raise" || choice === "bonus" || (choice === "talk" && rng(next) < talkChance(next, person))) {
    remember(next, "staffStayed", [], { staff: person.id });
    return { state: next, outcome: "stays" };
  }
  if (choice === "letGo") {
    next.money += person.salary;
    next.fame = Math.min(1000, next.fame + POACH.fame);
  }
  removeStaff(next, person.role);
  next.staffGone = [...(next.staffGone ?? []), person.id];
  return { state: next, outcome: "leaves" };
}

/** Maybe today Vanta calls someone (in place). Never on the day of another scene. */
function maybePoach(s: GameState) {
  if (s.poach) {
    if (!poachedPerson(s) || s.day - s.poach.day >= POACH.waits) s.poach = null;
    return;
  }
  const calls = s.poachCalls ?? [];
  if ((s.phase ?? 0) !== 1 || calls.length >= POACH.max || (calls.length && s.day - calls[calls.length - 1] < POACH.every)) return;
  // A trainee event or the monthly evaluation already asks for the player today.
  if (s.event || s.lastEventDay === s.day || dateOf(s.day + 1).getUTCDate() === 1) return;
  const list = staffOf(s).filter((p) => s.day - p.hiredDay >= POACH.minDays && !hadRaise(p));
  if (!list.length || rng(s) >= POACH.chance) return;
  const urn = list.flatMap((p) => Array<StaffMember>(RANKS.indexOf(p.level) <= RANKS.indexOf("C") ? POACH.beginner : 1).fill(p));
  s.poach = { staffId: pick(s, urn).id, day: s.day };
  s.poachCalls = [...calls, s.day];
}

/* ------------------------------------------------------------------ */
/* The day                                                             */
/* ------------------------------------------------------------------ */

const cheer = (list: Trainee[], n: number) => { for (const t of list) t.mood = Math.max(0, Math.min(100, t.mood + n)); };

/** What the building and the team do when a new day starts (in place). Returns the news. */
export function facilitiesDay(s: GameState): DayEvent[] {
  const events: DayEvent[] = [];
  if (hasRoom(s, "cafe")) {
    cheer(s.trainees, CAFE.mood);
    const home = s.trainees.filter((t) => t.activity.kind !== "job");
    if (weekdayOf(s.day) === CAFE.nightWeekday && home.length >= 2) {
      cheer(home, CAFE.nightMood);
      addHarmony(s, CAFE.nightHarmony);
      const n = pick(s, home), o = pick(s, home.filter((t) => t.id !== n.id));
      events.push({ key: "eventSocialNight", vars: { n: n.name, o: o.name } });
      noteGroupChat(s, "socialNight", [n.id, o.id]);
    }
  }
  const now = buildingOf(s).now;
  if (now && s.day >= now.endDay) {
    s.building = { done: [...buildingOf(s).done, now.id], now: null, opening: now.id };
    events.push({ key: "eventWorkDone", vars: { work: now.id } });
    s.log.unshift({ day: s.day, key: "logWorkDone", vars: { work: now.id } });
    rememberRoom(s, now.id);
    tellRoom(s, textKey(now.id));
  }
  for (const p of staffOf(s)) {
    const days = s.day - p.hiredDay;
    if (days <= 0 || days % STAFF_GROWS || RANKS.indexOf(p.level) >= RANKS.indexOf("S")) continue;
    p.level = RANKS[RANKS.indexOf(p.level) + 1];
    events.push({ key: "eventStaffUp", vars: { name: staffName(p.id), level: p.level } });
  }
  maybePoach(s);
  return events;
}
