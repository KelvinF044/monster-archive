import type { GameState, Trainee } from "../../engine";
import { faceOf } from "../../face";
import { MEMORY_IDS, type Memory, type MemoryId } from "../../memories";
import { GROUP_CHAT, type ChatEntry, type ChatThread } from "../../phone";
import { sampleGame } from "../pacote-2/sample";

/** Sample games with a phone and an album (never saved, never random). */

export type Scenario = "vazio" | "comeco" | "cheio";
export const SCENARIOS: { id: Scenario; pt: string; en: string }[] = [
  { id: "vazio", pt: "Primeiros dias · tudo vazio", en: "First days · all empty" },
  { id: "comeco", pt: "Fase 0 · poucas fotos", en: "Phase 0 · a few photos" },
  { id: "cheio", pt: "Fase 1 · tudo cheio", en: "Phase 1 · all full" },
];

const person = (t: Trainee) => ({ id: t.id, name: t.name, face: faceOf(t.look) });

/** [days ago, message, reply?, vars?] of each chat, oldest first; `unread` counts from the end. */
type Line = [ago: number, id: string, reply?: number, vars?: ChatEntry["vars"]];
function thread(day: number, from: number, lines: Line[], unread: number, more: Partial<ChatThread> & { cast?: ChatEntry["cast"] }): ChatThread {
  const { cast, ...rest } = more;
  const entries = lines.map(([ago, id, reply, vars], i): ChatEntry => ({ n: from + i, day: day - ago, id, vars, ...(cast ? { cast } : {}), ...(reply === undefined ? {} : { reply }) }));
  return { name: "", face: null, entries, readTo: entries[entries.length - 1 - unread]?.n ?? 0, ...rest };
}

export function phoneOf(g: GameState, few = false): GameState["phone"] {
  const t = g.trainees, d = g.day, of = (i: number) => ({ name: t[i].name, face: faceOf(t[i].look) }), o = (i: number) => ({ o: t[i].name });
  const chats: Record<string, ChatThread> = few
    ? { [t[0].id]: thread(d, 1, [[12, "arrived-any", 0], [1, "rest-hardworking"]], 1, of(0)), [t[1].id]: thread(d, 3, [[4, "work-any", 1, { client: "1" }]], 0, of(1)) }
    : {
      [t[4].id]: thread(d, 40, [[70, "arrived-any", 1], [31, "last-competitive", undefined, o(0)], [2, "month-competitive"]], 0, of(4)),
      [t[6].id]: thread(d, 10, [[44, "arrived-lazy"], [9, "morning-lazy", 0]], 0, of(6)),
      [t[3].id]: thread(d, 45, [[60, "arrived-shy"], [22, "street-shy", 0], [6, "work-shy", 1], [1, "night-sensitive"]], 0, of(3)),
      [t[2].id]: thread(d, 30, [[18, "street-natural"], [1, "morning-cheerful"], [0, "rest-any"]], 1, of(2)),
      [GROUP_CHAT]: thread(d, 50, [[90, "cafe-open", 1], [0, "cafe-open"]], 1, { cast: [person(t[2]), person(t[6]), person(t[1])] }),
      [t[0].id]: thread(d, 60, [[64, "arrived-any", 0], [30, "month-any"], [0, "rest-hardworking"]], 1, of(0)),
      gone: thread(d, 5, [[130, "arrived-any", 0], [95, "work-any", 1, { client: "1" }], [88, "month-any"]], 0, { name: "Choi Narae", face: 12, gone: true }),
    };
  return { chats, nextN: 100, used: [], lastOf: {}, lastDay: d };
}

const VARS: Partial<Record<MemoryId, Memory["vars"]>> = {
  firstJob: { client: "1" }, showcase: { grade: "A" }, showcaseTop: { grade: "SS", song: "Batter Up" }, evalTop: { grade: "S" }, firstEval: { grade: "B" },
  vanta: { choice: "stayed" }, firstStaff: { staff: "tak-eunbyul" }, staffStayed: { staff: "gil-dongpil" }, practiceOpen: { room: "practice" },
};
/** How many people each photo asks for. */
const COUNT: Record<MemoryId, number> = {
  opening: 0, firstThree: 3, firstJob: 1, firstStreet: 3, firstClick: 2, birthday: 7, lateNight: 1, vanta: 1, cafeOpen: 4, streetTop: 3, fullHouse: 7, christmas: 7,
  showcase: 3, showcaseTop: 3, newsDay: 5, newYear: 6, firstEval: 5, traineeOfMonth: 1, evalTop: 1, firstStaff: 1, staffStayed: 0, studioOpen: 3, dormOpen: 5, practiceOpen: 4, harmonyHigh: 7, fans3000: 5,
  firstVideo: 1, allVideos: 7, recording: 3, songOut: 3, fandom: 7,
  blossoms: 5, fair: 4, radio: 3, finalNight: 7, ourSeven: 7, concept: 7, firstRehearsal: 7, mvSet: 7, countdown: 7, midnight: 7, firstStage: 7, firstShow: 7, trophy: 7, signing: 7,
  secretFriend: 7, firstSun: 7, snowShoot: 7, sewingNight: 7, seollal: 7, corridor: 7, fanMeeting: 7, officialPhoto: 7,
};

export function memoriesOf(g: GameState, ids: readonly MemoryId[] = MEMORY_IDS, unseen = 0): Memory[] {
  return ids.map((id, i) => {
    // Somebody else is in front in each photo.
    const list = g.trainees.map((_, k) => g.trainees[(k + i * 2) % g.trainees.length]);
    return { id, day: Math.round(((i + 1) / (ids.length + 1)) * g.day), cast: list.slice(0, COUNT[id]).map(person), vars: VARS[id], seen: i < ids.length - unseen };
  });
}

/** Everybody in another mood, so the four faces are seen in one screen. */
const MOODS: [energy: number, mood: number][] = [[78, 72], [18, 60], [88, 92], [64, 28], [62, 88], [80, 55], [45, 70], [20, 44], [74, 90]];
const moody = (g: GameState): GameState => ({ ...g, trainees: g.trainees.map((t, i) => ({ ...t, energy: MOODS[i][0], mood: MOODS[i][1] })) });

export function sampleP3(id: Scenario): GameState {
  if (id === "vazio") { const g = sampleGame("fase0"); return { ...g, day: 9, trainees: g.trainees.slice(0, 3), phone: { chats: {}, nextN: 1, used: [], lastOf: {}, lastDay: 0 }, memories: [] }; }
  if (id === "comeco") { const g = moody(sampleGame("fase0")); return { ...g, phone: phoneOf(g, true), memories: memoriesOf(g, ["opening", "firstThree", "firstJob", "firstStreet"], 1) }; }
  const g = moody(sampleGame("tudo"));
  return { ...g, phone: phoneOf(g), memories: memoriesOf(g) };
}
