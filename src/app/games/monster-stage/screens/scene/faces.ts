import type { SceneId } from "../../content/scenes";
import type { Expression } from "../../expressions";

/**
 * The face of the trainees in a scene. The heart of the moment comes from the scene (before the choice, and after
 * each answer) and the line changes it: a shout, a question, a line that trails off. So it keeps working when the
 * Story team rewrites, adds or removes a line, in both languages.
 */
type Heart = { now: [Expression, Expression]; after?: [Expression, Expression] };
const HEART: Record<SceneId, Heart> = {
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
  twoNames: { now: ["normal", "sad"], after: ["tired", "excited"] },
  posterNight: { now: ["excited", "happy"], after: ["excited", "happy"] },
  danceCover: { now: ["happy", "excited"], after: ["excited", "happy"] },
  evaluationNight: { now: ["normal", "sad"], after: ["normal", "excited"] },
  allSeven: { now: ["happy", "sad"], after: ["excited", "happy"] },
  sameFan: { now: ["excited", "happy"], after: ["excited", "happy"] },
  beforeThem: { now: ["normal", "sad"], after: ["excited", "tired"] },
  batterCover: { now: ["excited", "happy"], after: ["excited", "happy"] },
  balladNight: { now: ["happy", "tired"], after: ["happy", "tired"] },
  tourTalk: { now: ["excited", "happy"], after: ["happy", "excited"] },
  morningAfter: { now: ["excited", "happy"], after: ["happy", "excited"] },
  morningAfterLate: { now: ["excited", "happy"], after: ["happy", "excited"] },
  contract: { now: ["normal", "normal"], after: ["normal", "happy"] },
  secretFriend: { now: ["happy", "excited"], after: ["excited", "happy"] },
  firstSun: { now: ["happy", "happy"], after: ["excited", "happy"] },
  firstSunSeven: { now: ["happy", "happy"], after: ["excited", "happy"] },
  snowShoot: { now: ["excited", "excited"], after: ["excited", "happy"] },
  lateCostume: { now: ["sad", "normal"], after: ["tired", "happy"] },
  halfHour: { now: ["normal", "sad"], after: ["happy", "happy"] },
  seollal: { now: ["happy", "sad"], after: ["happy", "tired"] },
  corridor: { now: ["normal", "normal"], after: ["happy", "normal"] },
  firstWin: { now: ["excited", "excited"], after: ["happy", "excited"] },
  firstFan: { now: ["happy", "excited"], after: ["excited", "happy"] },
  yearHalf: { now: ["excited", "happy"] },
  yearHalfLate: { now: ["excited", "happy"] },
};

const LOW: Expression[] = ["sad", "tired"];
/** `speaks`: this line is hers. `i`: her place in the group, so nobody copies the face of the one beside her. */
export function faceFor(id: SceneId, choice: 0 | 1 | undefined, line: string, speaks: boolean, i: number): Expression {
  const heart = HEART[id], base = choice !== undefined && heart.after ? heart.after[choice] : heart.now[i % 2];
  if (!speaks) return i > 1 && i % 3 === 2 ? (LOW.includes(base) ? "normal" : "happy") : base;
  if (/!/.test(line) || /[A-ZÀ-Ý]{4,}/.test(line)) return "excited";
  if (/^\s*(\.\.\.|…)/.test(line)) return LOW.includes(base) ? base : "normal";
  if (/\?/.test(line)) return base === "excited" ? "happy" : base;
  return base;
}
