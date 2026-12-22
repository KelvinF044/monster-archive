/**
 * Package P2, building and team: renovations and the four staff roles. Pure rules, no text
 * (texts: content/facilities-copy.ts, keys studio, dorm, cafe and practice; people by StaffId).
 */

import { M, RANKS, clone, type GameState, type Rank, type TeacherRole } from "./engine.ts";
import { STAFF_CANDIDATES, type StaffId } from "./content/facilities-copy.ts";
import type { RoomId, StaffRole } from "./content/effects.ts";

/* ------------------------------------------------------------------ */
/* Renovations                                                         */
/* ------------------------------------------------------------------ */

export type WorkId = "studio" | "dorm" | "cafe" | "practice-vocal" | "practice-dance" | "practice-rap";
export const WORKS: WorkId[] = ["cafe", "practice-dance", "practice-vocal", "practice-rap", "dorm", "studio"];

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
  next.building = { ...buildingOf(next), now: { id, startDay: next.day, endDay: next.day + WORK[id].days } };
  return next;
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

/** Monthly salary and how much of the role's effect each level gives. The hire costs one month in advance. */
export const STAFF_LEVEL: Record<Rank, { salary: number; power: number }> = {
  D: { salary: 2 * M, power: 0.4 }, C: { salary: 3 * M, power: 0.6 }, B: { salary: 4.5 * M, power: 0.8 },
  A: { salary: 7 * M, power: 1 }, S: { salary: 10 * M, power: 1.2 }, SS: { salary: 14 * M, power: 1.4 },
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
  next.staff = [...staffOf(next).filter((p) => p.role !== role), { id, role, level: c.level, salary: c.salary, hiredDay: next.day }];
  return next;
}

export function dismissStaff(state: GameState, role: StaffRole): GameState {
  if (!staffIn(state, role)) return state;
  const next = clone(state);
  next.staff = staffOf(next).filter((p) => p.role !== role);
  return next;
}
