/**
 * Fase 2 (Debut), package 3: the wall of the fans. Each post is a fact of this save (what the player chose, filmed, posted
 * or played), and content/fan-wall.ts turns it into words. The save keeps the newest ones.
 */

import { PARTS, debutWork, theSeven, voiceSeconds, type Part } from "./debut.ts";
import { RANKS, type GameState, type Trainee } from "./engine.ts";
import { RELEASE_MAX, launchOf, personOf } from "./launch.ts";
import { MOMENTS, momentFit, mvOf } from "./mv.ts";
import { noteGroupChat } from "./phone.ts";
import { coolingOf, roadDice, roadOf } from "./road.ts";
import { countdownOf } from "./teasers.ts";

/** What the post talks about. "note": something to do better, always about the work, never about a person. */
export const POST_TOPICS = ["song", "part", "scene", "teaser", "stage", "reply", "solo", "street", "quiet", "show", "trophy", "pose", "signing", "meeting", "letter", "cover", "echo"] as const;
export type PostTopic = (typeof POST_TOPICS)[number];
export type WallPost = {
  /** Goes up by one: also picks the version of the text, the paper and the place. */
  n: number;
  day: number;
  topic: PostTopic;
  tone: "love" | "note";
  /** Trainee id and name (copied: she stays on the wall). */
  who?: { id: string; name: string; face: number };
  /** Raw facts: part, set, teaser, grade, topic of the reply, kind of solo job; of package 4: show, place, expression, card; of the fan club meeting: song, game, letter. */
  vars?: Record<string, string | number>;
  likes: number;
};
export const WALL_KEPT = 30;
export const wallOf = (s: GameState): WallPost[] => debutWork(s).wall ?? [];
/** In place. Without `likes`, some of the fans of today. */
export function pinPost(s: GameState, post: Omit<WallPost, "n" | "day" | "likes"> & { likes?: number }) {
  if (!s.debutRoom) return;
  const wall = wallOf(s), n = (wall[0]?.n ?? 0) + 1, crowd = post.who ? 0.012 : 0.008;
  s.debutRoom.wall = [{ likes: Math.max(3, Math.round(s.fans * crowd * (0.4 + roadDice(s, `likes:${n}`)() * 1.2) * (post.tone === "note" ? 0.5 : 1))), ...post, n, day: s.day }, ...wall].slice(0, WALL_KEPT);
}
/** Posts since the player last opened the wall. */
export const wallNew = (s: GameState) => wallOf(s).filter((p) => p.n > (debutWork(s).wallSeen ?? 0)).length;
export function readWall(state: GameState): GameState {
  const top = wallOf(state)[0]?.n ?? 0;
  return !state.debutRoom || (state.debutRoom.wallSeen ?? 0) >= top ? state : { ...state, debutRoom: { ...state.debutRoom, wallSeen: top } };
}

/* ---------- What they write about ---------- */

type Fact = Pick<WallPost, "topic" | "who" | "vars">;
const member = (s: GameState, id: string | undefined) => theSeven(s).find((t) => t.id === id);
const withHer = (t: Trainee | undefined) => (t ? { who: personOf(t) } : {});
const partFact = (s: GameState, part: Part): Fact => ({ topic: "part", ...withHer(member(s, debutWork(s).single?.voices.parts[part])), vars: { part } });
/** The scene of the MV people talk about: somebody alone in it, or the one that suits its moment best. */
const sceneFact = (s: GameState, skip = 0): Fact => {
  const scenes = (mvOf(s)?.scenes ?? []).map((x, i) => ({ ...x, value: momentFit(x, MOMENTS[i]) + (x.cast.length === 1 ? 1 : 0) })).sort((a, b) => b.value - a.value), scene = scenes[skip % Math.max(1, scenes.length)];
  // With all seven in it, it is nobody's scene.
  return scene ? { topic: "scene", ...(scene.cast.length < 7 ? withHer(member(s, scene.cast[0])) : {}), vars: { set: scene.set, camera: scene.camera } } : { topic: "scene" };
};
const songFact = (s: GameState): Fact => { const { concept } = debutWork(s); return { topic: "song", ...(concept ? { vars: { concept } } : {}) }; };
const love = (s: GameState, fact: Fact) => pinPost(s, { ...fact, tone: "love" }), note = (s: GameState, fact: Fact) => pinPost(s, { ...fact, tone: "note" });

/** At midnight (in place): the song, the voices, a scene, a teaser, and one kind request about what was weakest. */
export function pinRelease(s: GameState) {
  const { single } = debutWork(s), { pieces } = launchOf(s)!.release, posted = countdownOf(s).posted, teaser = posted.findLast((p) => p.rises) ?? posted.at(-1);
  const seconds = single ? voiceSeconds(single.voices) : {}, main = PARTS.filter((p) => p !== "killing").reduce((a, b) => ((seconds[single?.voices.parts[b] ?? ""] ?? 0) > (seconds[single?.voices.parts[a] ?? ""] ?? 0) ? b : a));
  const weakest = (["song", "video", "countdown"] as const).reduce((a, b) => (pieces[b] / RELEASE_MAX[b] < pieces[a] / RELEASE_MAX[a] ? b : a));
  if (teaser) love(s, { topic: "teaser", vars: { teaser: teaser.teaser } });
  love(s, partFact(s, main));
  note(s, weakest === "song" ? songFact(s) : weakest === "video" ? sceneFact(s, 1) : { topic: "teaser" });
  love(s, sceneFact(s));
  love(s, songFact(s));
  love(s, partFact(s, "killing"));
}
export function pinReply(s: GameState) {
  const { reply } = launchOf(s)!.release;
  if (reply) love(s, { topic: "reply", ...withHer(member(s, reply.who)), vars: { reply: reply.topic } });
}
/** After the first stage (in place). A request only when there is something to ask for. */
export function pinStage(s: GameState) {
  const { grade } = launchOf(s)!.stage!, vars = { grade }, star = member(s, debutWork(s).single?.voices.parts.killing);
  if (RANKS.indexOf(grade) < RANKS.indexOf("A")) note(s, { topic: "stage", vars });
  love(s, { topic: "stage", ...withHer(star), vars });
  love(s, { topic: "stage", vars });
}
/** After a street stage (in place): at most one a week, or the wall would talk of nothing else. */
export function pinStreet(s: GameState, lineup: Trainee[]) {
  if (!launchOf(s)?.stage || wallOf(s).some((p) => p.topic === "street" && s.day - p.day < 7)) return;
  const known = lineup.filter((t) => member(s, t.id));
  if (known.length) love(s, { topic: "street", who: personOf(known[Math.floor(roadDice(s, `street:${s.day}`)() * known.length)]) });
}

/** A new post every few days (in place), and the seven read the wall now and then. `debut`: the day of the debut. */
const WALL = { every: 4, notes: 0.18, read: 28 } as const;
export function wallDay(s: GameState, debut: number) {
  const days = s.day - debut;
  if (days % WALL.read === 2) noteGroupChat(s, "wallGroup");
  if (days <= 0 || days % WALL.every) return;
  const roll = roadDice(s, `wall:${s.day}`), quiet = s.day - roadOf(s).newsDay > 2 * coolingOf(s).coldAfter;
  // Never the same subject twice in a row: what the last posts talked about waits.
  const last = wallOf(s).slice(0, 2).map((p) => p.topic), topics = (["song", "part", "scene", "stage", ...(days < 40 ? ["teaser" as const] : [])] as const).filter((t) => !last.includes(t));
  const topic = quiet && !last.includes("quiet") ? "quiet" : topics[Math.floor(roll() * topics.length)], pick = roll(), posted = countdownOf(s).posted;
  const fact: Fact = topic === "part" ? partFact(s, PARTS[Math.floor(pick * PARTS.length)]) : topic === "scene" ? sceneFact(s, Math.floor(pick * 4)) : topic === "song" ? songFact(s)
    : topic === "teaser" && posted.length ? { topic, vars: { teaser: posted[Math.floor(pick * posted.length)].teaser } } : { topic };
  (roll() < WALL.notes ? note : love)(s, fact);
}
