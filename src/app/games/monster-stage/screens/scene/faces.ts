import type { Phase1SceneId } from "../../content/phase1-scenes";
import type { Expression } from "../../expressions";

/**
 * The face of the trainees in a scene. The heart of the moment comes from the scene (before the choice, and after
 * each answer) and the line changes it: a shout, a question, a line that trails off. So it keeps working when the
 * Story team rewrites, adds or removes a line, in both languages.
 */
type Heart = { now: [Expression, Expression]; after?: [Expression, Expression] };
const HEART: Record<Phase1SceneId, Heart> = {
  newYear: { now: ["happy", "excited"], after: ["excited", "tired"] },
  firstEvaluation: { now: ["normal", "sad"], after: ["happy", "happy"] },
  investor: { now: ["normal", "happy"], after: ["happy", "happy"] },
  investorSmall: { now: ["normal", "happy"], after: ["excited", "happy"] },
  teacherOffer: { now: ["sad", "sad"], after: ["happy", "sad"] },
  blossoms: { now: ["excited", "happy"], after: ["happy", "happy"] },
  videoDiary: { now: ["happy", "excited"], after: ["excited", "sad"] },
  investorHappy: { now: ["excited", "happy"] },
  investorUpset: { now: ["sad", "sad"] },
  summerFair: { now: ["excited", "happy"], after: ["excited", "excited"] },
  airConditioning: { now: ["tired", "tired"], after: ["happy", "tired"] },
  moonveil: { now: ["excited", "happy"], after: ["happy", "happy"] },
  noctyra: { now: ["sad", "sad"], after: ["excited", "happy"] },
  lineupFear: { now: ["sad", "sad"], after: ["happy", "normal"] },
  finalEvaluation: { now: ["normal", "sad"], after: ["happy", "normal"] },
  finalEvaluationLate: { now: ["normal", "happy"], after: ["happy", "normal"] },
  finalPassed: { now: ["excited", "excited"] },
  finalPassedLate: { now: ["excited", "excited"] },
  finalPostponed: { now: ["sad", "sad"], after: ["normal", "happy"] },
};

const LOW: Expression[] = ["sad", "tired"];
/** `speaks`: this line is hers. `i`: her place in the group, so nobody copies the face of the one beside her. */
export function faceFor(id: Phase1SceneId, choice: 0 | 1 | undefined, line: string, speaks: boolean, i: number): Expression {
  const heart = HEART[id], base = choice !== undefined && heart.after ? heart.after[choice] : heart.now[i % 2];
  if (!speaks) return i > 1 && i % 3 === 2 ? (LOW.includes(base) ? "normal" : "happy") : base;
  if (/!/.test(line) || /[A-ZÀ-Ý]{4,}/.test(line)) return "excited";
  if (/^\s*(\.\.\.|…)/.test(line)) return LOW.includes(base) ? base : "normal";
  if (/\?/.test(line)) return base === "excited" ? "happy" : base;
  return base;
}
