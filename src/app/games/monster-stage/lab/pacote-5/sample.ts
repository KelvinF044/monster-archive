import { BM_NEWS } from "../../content/bm-news";
import { PHASE1_SCENES, type Phase1SceneId, type PostponedReason } from "../../content/phase1-scenes";
import { ATTRS, clone, dayOf, type GameState } from "../../engine";
import { faceOf } from "../../face";
import { confirmDebut, panelSeven, runFinal, suggestPositions } from "../../final";
import { bestType } from "../../phase1";
import type { EventId } from "../../phase0";
import { finishScene, type SceneNow } from "../../plot";
import { songMembers } from "../../road";
import { roadGame } from "../pacote-4/sample";

/** Sample games of the story of Fase 1 (never saved, never random). */
export const SCENES = Object.keys(PHASE1_SCENES) as Phase1SceneId[];
const EXTRA = [["Alessandra Vasconcelos", 13], ["Nattaporn Wongsakul", 21]] as const;

/** `team`: how many trainees live in the agency (up to 11). Two of them have long names. */
export function storyGame(date = "2023-06-10", team = 9): GameState {
  const g = clone(roadGame({ step: 3, videos: 7, song: "out", fandom: "gold" }));
  EXTRA.forEach(([name, face], i) => g.trainees.push({ ...structuredClone(g.trainees[i]), id: `lab-${9 + i}`, name, look: { ...g.trainees[i].look, face }, age: 14 + i * 5 }));
  g.trainees = g.trainees.slice(0, team);
  return { ...g, day: dayOf(date), harmony: 58, money: g.money, event: null, proposal: null, suggestion: null, plot: { since: dayOf("2023-01-01"), done: [], news: [] } };
}
const person = (g: GameState, i: number) => { const t = g.trainees[i]; return t ? { id: t.id, name: t.name, face: faceOf(t.look) } : undefined; };

export function nowOf(g: GameState, id: Phase1SceneId, k = 0): SceneNow {
  const t = person(g, k % g.trainees.length), o = g.trainees.length > 1 ? person(g, (k + 2) % g.trainees.length) : undefined;
  return {
    id, day: dayOf(PHASE1_SCENES[id].date), ...(t ? { t } : {}), ...(o ? { o } : {}),
    ...(id === "teacherOffer" ? { teacher: "Choi Hana" } : {}), ...(id === "finalPostponed" ? { reason: "grade" as PostponedReason } : {}), ...(id === "noctyra" ? { song: "recording" as const } : {}),
  };
}
export function sceneGame(id: Phase1SceneId, team = 9, k = SCENES.indexOf(id)): GameState {
  if (id.startsWith("finalPassed")) return { ...debutGame(team), step: "scene" };
  const g = storyGame(PHASE1_SCENES[id].date, team);
  return { ...g, step: "scene", plot: { ...g.plot!, now: nowOf(g, id, k) } };
}

export function finalGame(passed: boolean, team = 9): GameState {
  const g = storyGame("2023-11-26", team);
  g.trainees.forEach((t, i) => { for (const a of ATTRS) t.attrs[a] = Math.min(97, Math.max(12, t.attrs[a] * (passed ? 1.12 : 0.55) - i * 1.5)); });
  return runFinal({ ...g, step: "final-setup" }, {
    types: Object.fromEntries(g.trainees.map((t) => [t.id, bestType(t)])), trio: songMembers(g).map((t) => t.id),
    performance: { mode: "play", level: "normal", accuracy: passed ? 0.92 : 0.5, maxCombo: 58, perfect: 74, good: 15, miss: 4 },
  }, 3);
}
export const lineupGame = (team = 9): GameState => ({ ...finalGame(true, team), step: "final-lineup" });
/** The night of the seven, with the scene open. */
export function debutGame(team = 9): GameState {
  const g = lineupGame(team), seven = panelSeven(g).flatMap((id) => g.trainees.find((t) => t.id === id) ?? []);
  return confirmDebut(g, suggestPositions(seven));
}
export function doneGame(long = false): GameState {
  const g = finishScene(debutGame(long ? 11 : 9)), done = diaryGame().plot!.done;
  if (long) { g.agencyName = "Constelação Entretenimento"; g.road!.groupName = "MIDNIGHT MOCHI W"; }
  g.plot!.debut!.cast.forEach((p) => { if (long && p.position !== "maknae") { p.name = "Alessandra Vasconcelos"; } });
  return { ...g, plot: { ...g.plot!, done: [...g.plot!.done, ...done] } };
}

const LIVED: Phase1SceneId[] = ["newYear", "firstEvaluation", "investor", "teacherOffer", "blossoms", "videoDiary", "investorHappy", "summerFair", "airConditioning", "moonveil", "noctyra", "lineupFear"];
/** `n` scenes lived; the first trainee of each one may have left the agency. */
export function diaryGame(n = LIVED.length): GameState {
  const g = storyGame(n ? PHASE1_SCENES[LIVED[n - 1]].date : "2023-01-01");
  const done = LIVED.slice(0, n).map((id, i) => ({ ...nowOf(g, id, i), ...(i === 4 ? { t: { id: "gone", name: "Choi Narae", face: 12 } } : {}), ...(PHASE1_SCENES[id].effects ? { choice: (i % 2) as 0 | 1, version: 0 } : {}) })).reverse();
  return { ...g, plot: { ...g.plot!, done } };
}
/** News up to that day; the last `fresh` were not seen. */
export function newsGame(date = "2023-11-20", fresh = 2, team = 9): GameState {
  const g = storyGame(date, team), list = BM_NEWS.filter((v) => dayOf(v.date) <= g.day).reverse();
  return { ...g, plot: { ...g.plot!, news: list.map((v, i) => ({ id: v.id, day: dayOf(v.date), seen: i >= fresh })) } };
}
export function eventGame(id: EventId, k = 2): GameState {
  const g = storyGame("2023-06-10");
  return { ...g, event: { id, traineeId: g.trainees[k].id, otherId: g.trainees[(k + 3) % 7].id, day: g.day } };
}
