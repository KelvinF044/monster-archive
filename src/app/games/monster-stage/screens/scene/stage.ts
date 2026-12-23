import type { BackdropId } from "../../backdrops";
import { PHASE1_SCENES, type Phase1SceneId, type SceneLine } from "../../content/phase1-scenes";
import type { Expression } from "../../expressions";
import type { SceneNow } from "../../plot";
import type { Theme } from "../../sheets/news/Broadcast";
import { mentioned, type Body, type Roll } from "./body";
import type { Standing } from "./Company";
import { faceFor } from "./faces";
import type { Air } from "./Place";

/** The direction of a scene, always worked out from its lines: the Story team can rewrite one and nothing breaks. */

/** Weather and light of a place on that day. The new places bring their own (Place.tsx). */
export function airOf(id: Phase1SceneId, bg: BackdropId): Air[] {
  switch (id) {
    case "newYear": return bg === "city" ? ["snow", "fireworks"] : bg === "sunrise" ? [] : ["night"];
    case "blossoms": return bg === "street" ? ["petals"] : [];
    case "summerFair": return bg === "fair" ? [] : ["warm"];
    case "airConditioning": return bg === "studio" ? ["heat"] : ["warm"];
    case "noctyra": return bg === "garage" ? [] : ["cold"];
    case "lineupFear": return bg === "stairs" ? [] : ["night"];
    case "finalPostponed": return ["cold"];
    case "finalEvaluation": case "finalEvaluationLate": case "finalPassed": case "finalPassedLate": return bg === "hall" ? ["night"] : ["cold"];
    default: return [];
  }
}
export const isFinalNight = (id: Phase1SceneId) => id.startsWith("finalEvaluation") || id.startsWith("finalPassed");

/** What is on the screen of the office while this line is said, if anything. */
export function onScreen(id: Phase1SceneId, line: SceneLine, bg: BackdropId): Theme | null {
  if (line[0] === "news") return id === "noctyra" ? "noctyra" : id === "newYear" ? "reveal" : id === "finalEvaluation" ? "midnight" : id === "finalPassed" ? "batter" : "calendar";
  return id === "finalPassed" && bg === "office" ? "batter" : id === "newYear" && bg === "agency" && line[0] === "narrator" ? "dance" : null;
}

export const bgOf = (id: Phase1SceneId, step: number, choice?: 0 | 1): BackdropId => {
  const { bg, bgAfter } = PHASE1_SCENES[id];
  return choice !== undefined ? bgAfter?.[choice] ?? bg[bg.length - 1] : bg[Math.min(step, bg.length - 1)];
};

/** Nobody fills an empty house: these are scenes of one or two people. */
const ALONE: Phase1SceneId[] = ["lineupFear", "videoDiary", "noctyra"];
const HOUSE = 5, FRONT = 3;

/**
 * Who is on stage for `lines[at]`: the last three who spoke in this part, in the order they arrived, and the trainees
 * of the scene from the start (they live here; a guest makes an entrance). The rest of the house stands behind.
 */
export function cast(now: SceneNow, roll: Roll, lines: SceneLine[], at: number, choice: 0 | 1 | undefined, watching: boolean): Standing[] {
  const line = lines[at], front: Body[] = [], recent = new Map<string, number>();
  const enter = (b: Body | null, when: number) => { if (!b) return; if (!recent.has(b.key)) front.push(b); recent.set(b.key, when); };
  for (const who of ["t", "o"] as const) if (lines.some((l) => l[0] === who || mentioned(l, roll.of(who))) || (who === "t" && choice === undefined)) enter(roll.of(who), -1);
  lines.slice(0, at + 1).forEach((l, i) => enter(roll.of(l[0]), i));
  if (watching && front.length < 2) enter(roll.of("o"), -1);
  while (front.length > FRONT) front.splice(front.indexOf([...front].sort((a, b) => recent.get(a.key)! - recent.get(b.key)!)[0]), 1);
  const speaker = roll.of(line[0]), named = [...front, ...roll.crew].filter((b) => mentioned(line, b)).map((b) => b.key);
  const stand = (body: Body, row: "front" | "back", i: number): Standing => {
    const speaks = body.key === speaker?.key;
    const lit = speaks || (line[0] === "narrator" && !watching && (!named.length || named.includes(body.key)));
    const expression: Expression = body.art ? "normal" : watching ? (now.id === "noctyra" ? "sad" : i % 2 ? "happy" : "excited") : faceFor(now.id, choice, speaks ? line[1] : "", speaks, body.key === now.t?.id ? 0 : body.key === now.o?.id ? 1 : i + 2);
    return { body, row, expression, lit, speaks };
  };
  const behind = ALONE.includes(now.id) ? [] : roll.crew.filter((b) => !recent.has(b.key)).slice(0, HOUSE);
  return [...behind.map((b, i) => stand(b, "back", i)), ...front.map((b, i) => stand(b, "front", i))];
}
