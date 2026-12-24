/**
 * What Han Seol notices about the week on the fridge. Pure: it reads the saved routine (or a draft of it
 * put inside the state), and the planner turns each id into one of the texts of planner.warnings.
 */

import type { Attr, GameState, TeacherRole } from "../engine.ts";
import { roomInWorks, roomSeats } from "../facilities.ts";
import { daysToEval, isPhase1 } from "../phase1.ts";
import { judged } from "../plot.ts";
import { planOf, ROOM_OF, routineOf, weekdayOf, type PlanWarning, type WeekPlan } from "../routine.ts";

/** Most urgent first; one of each kind (one per subject for missing teachers, one per room for lack of space). */
export function planWarnings(state: GameState): PlanWarning[] {
  const plans = state.trainees.map((t) => planOf(state, t.id)).filter((w): w is WeekPlan => w !== null);
  const { group } = routineOf(state);
  // Before anybody is hired there is still a week on the door.
  const weeks = plans.length ? plans : group ? [group] : [];
  if (!weeks.length) return [];
  const out: PlanWarning[] = [];

  // The evaluation is on the last day of the month: the day before it should be a rest day.
  const left = daysToEval(state);
  if (isPhase1(state) && left >= 1 && left <= 7 && judged(state, state.day + left).length) {
    const day = weekdayOf(state.day + left), eve = (day + 6) % 7;
    if (weeks.some((w) => w[eve].kind !== "rest")) out.push({ id: "evaluation", weekday: day });
  }
  if (weeks.some((w) => w.every((b) => b.kind !== "rest"))) out.push({ id: "noRest" });
  else if (weeks.every((w) => w.every((b) => b.kind === "rest"))) out.push({ id: "allRest" });

  const lessons = new Set<TeacherRole>(), rooms = new Set<TeacherRole>();
  for (let weekday = 0; weekday < 7; weekday += 1) {
    const blocks = weeks.map((w) => w[weekday]);
    for (const b of blocks) {
      if (b.kind !== "class" || lessons.has(b.attr) || state.teachers.some((t) => t.role === b.attr && !t.teaching)) continue;
      lessons.add(b.attr);
      out.push({ id: "noTeacher", weekday, attr: b.attr });
    }
    const inRoom: Record<TeacherRole, Attr[]> = { vocal: [], dance: [], rap: [] };
    for (const b of blocks) if (b.kind === "group") inRoom[ROOM_OF[b.attr]].push(b.attr);
    for (const room of ["dance", "vocal", "rap"] as TeacherRole[]) {
      if (rooms.has(room) || inRoom[room].length <= (roomInWorks(state, room) ? 0 : roomSeats(state, room))) continue;
      rooms.add(room);
      out.push({ id: "roomFull", weekday, attr: inRoom[room][0] });
    }
  }
  return out;
}
