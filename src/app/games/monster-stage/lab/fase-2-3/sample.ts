import { theSeven, type Concept } from "../../debut";
import { clone, M, type GameState, type Rank } from "../../engine";
import { debutOf } from "../../final";
import { answerFans, closeDebut, firstStage, launchOf, releaseSingle, type Reply } from "../../launch";
import { TEASERS } from "../../teasers";
import { countdownGame } from "../fase-2-2/sample";

/** Sample games of the night of the debut and of what comes after it (never saved, never random). */
export type NightAt = "eve" | "out" | "replied" | "result" | "after";
export type NightOptions = { long?: boolean; reply?: Reply; /** First time: the hint of the night is still on the screen. */ first?: boolean; /** Forces the two grades, to see every version of the screen. */ grade?: Rank; /** Notes of the wall that were already read. */ read?: number; days?: number };

export function nightGame(at: NightAt, concept: Concept, o: NightOptions = {}): GameState {
  let g = clone(countdownGame(concept, 7, [...TEASERS], { long: o.long }));
  const date = debutOf(g)!.date;
  g.day = date; g.step = "debut-night"; g.money = 60 * M; g.fans = 18_400;
  g.seen = [...new Set([...g.seen, "rosterEight"])];
  g.helpSeen = [...(g.helpSeen ?? []).filter((id) => id !== "debutNight"), ...(o.first ? [] : ["debutNight" as const])];
  for (const t of theSeven(g)) { t.energy = 84; t.mood = 82; t.activity = { kind: "rest" }; }
  if (at === "eve") return g;
  g = releaseSingle(g);
  if (o.grade) patch(g, o.grade);
  if (at === "out") return g;
  const topic = o.reply ?? "group";
  g = answerFans(g, topic, topic === "member" ? theSeven(g)[2].id : undefined);
  if (at === "replied") return g;
  g = firstStage(g);
  if (o.grade) patch(g, o.grade);
  if (at === "result") return g;
  g = closeDebut(g);
  g.step = "hub"; g.day += o.days ?? 2;
  g.event = null; g.lastEventDay = g.day;
  if (g.debutRoom) g.debutRoom.wallSeen = o.read ?? 0;
  return g;
}
const SCORE: Record<Rank, number> = { D: 31, C: 48, B: 62, A: 76, S: 88, SS: 97 };
function patch(g: GameState, grade: Rank) {
  const l = launchOf(g), score = SCORE[grade];
  if (!l) return;
  Object.assign(l.release, { grade, score });
  if (l.stage) { Object.assign(l.stage, { grade, score }); Object.assign(l, { grade, score }); }
}
