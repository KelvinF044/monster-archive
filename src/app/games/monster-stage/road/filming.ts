/**
 * Filming an introduction video (package P4): three takes, one for each line she says. In every take
 * her face changes, and there is one moment when it is exactly right: the player presses then. Pure:
 * the screen gives the time, this file says when the moment is and how good the take was.
 *
 * Nothing is lost by missing: the video always comes out, only its quality changes. "Leave it to the
 * team" (auto) films three good takes.
 */

import { EXPRESSIONS, type Expression } from "../expressions.ts";

export const TAKES = 3;
/** Seconds of one take, from "action" to "cut". */
export const TAKE_SECONDS = 4.2;

export type TakeMark = "perfect" | "good" | "miss";
export type Take = { mark: TakeMark; expression: Expression };
/** What her face does in one take: `beats` in order, one of them is the moment. */
export type TakePlan = { beats: { t: number; expression: Expression }[]; moment: { t: number; expression: Expression } };

/** Seconds to each side of the moment for somebody with level 50 in the attribute of the video. */
export const TAKE_WINDOW = { perfect: 0.16, good: 0.38 } as const;
export const TAKE_POINTS: Record<TakeMark, number> = { perfect: 1, good: 0.6, miss: 0.15 };
/** Whoever is good at it holds the moment a little longer: 85% to 125% of the window. */
export const takeWindow = (level: number) => {
  const k = 0.85 + Math.max(0, Math.min(100, level)) * 0.004;
  return { perfect: TAKE_WINDOW.perfect * k, good: TAKE_WINDOW.good * k };
};

function dice(seed: number) {
  let h = Math.imul(seed ^ 0x51ed270b, 0x85ebca6b);
  return () => {
    let t = (h += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The same video always has the same three takes. The first is plain; the others have a false start. */
export function planTakes(seed: number): TakePlan[] {
  const roll = dice(seed);
  return Array.from({ length: TAKES }, (_, i) => {
    const at = 1.7 + roll() * 1.5, moment = { t: at, expression: (roll() < 0.6 ? "excited" : "happy") as Expression };
    // A false start is a face that looks like a moment and is not: never the plain one she already has.
    const others = EXPRESSIONS.filter((e) => e !== moment.expression && e !== "excited" && e !== "normal");
    const beats = [{ t: 0, expression: "normal" as Expression }];
    if (i > 0) beats.push({ t: 0.7 + roll() * 0.5, expression: others[Math.floor(roll() * others.length)] });
    beats.push(moment, { t: Math.min(TAKE_SECONDS - 0.2, at + 0.75), expression: "normal" });
    return { beats, moment };
  });
}

/** `at`: when the player pressed, or null when the take ended without a press. */
export function judgeTake(plan: TakePlan, at: number | null, level: number): Take {
  const w = takeWindow(level), off = at === null ? Infinity : Math.abs(at - plan.moment.t);
  const mark: TakeMark = off <= w.perfect ? "perfect" : off <= w.good ? "good" : "miss";
  const seen = at === null ? plan.beats[0] : [...plan.beats].reverse().find((b) => b.t <= at) ?? plan.beats[0];
  return { mark, expression: mark === "miss" ? seen.expression : plan.moment.expression };
}

export const autoTakes = (plans: TakePlan[]): Take[] => plans.map((p) => ({ mark: "good", expression: p.moment.expression }));

/** 0..1 */
export const takesQuality = (takes: Take[]) => (takes.length ? Math.round((takes.reduce((sum, t) => sum + TAKE_POINTS[t.mark], 0) / takes.length) * 100) / 100 : TAKE_POINTS.good);
