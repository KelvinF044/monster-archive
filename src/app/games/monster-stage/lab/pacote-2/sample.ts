import { M, newGame, setActivity, type Activity, type Attr, type GameState, type Look, type Origin, type Teacher, type Trait, type Trainee } from "../../engine";
import { WORKS, type WorkId } from "../../facilities";
import { presetWeek, weekdayOf, type WeekPlan } from "../../routine";

/** Sample games for the lab (never saved, never random). */

const look = (face: number): Look => ({ skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0, face });
const PEOPLE: [name: string, origin: Origin, face: number, traits: Trait[], energy: number, mood: number, attrs: [number, number, number, number, number, number]][] = [
  ["Park Harin", "kr", 0, ["hardworking"], 82, 70, [64, 60, 45, 58, 62, 49]],
  ["Kang Iseul", "kr", 27, ["perfectionist"], 34, 52, [71, 58, 40, 60, 55, 39]],
  ["Lim Dasol", "kr", 11, ["cheerful"], 91, 84, [42, 66, 51, 63, 70, 75]],
  ["Yoon Gaon", "kr", 4, ["shy", "sensitive"], 76, 61, [68, 41, 38, 57, 44, 36]],
  ["Mariana Costa", "br", 16, ["competitive"], 58, 78, [48, 72, 63, 52, 71, 60]],
  ["Hikari Mori", "jp", 19, ["natural"], 88, 74, [55, 69, 47, 80, 66, 58]],
  ["Ploy Srisuk", "th", 23, ["lazy", "cheerful"], 70, 81, [50, 44, 66, 61, 58, 73]],
  ["Seo Yesol", "kr", 8, ["competitive"], 63, 57, [59, 62, 70, 55, 64, 52]],
  ["Bea Santos", "ph", 30, ["sensitive"], 79, 66, [77, 49, 42, 54, 61, 47]],
];
const DOING: Activity[] = [
  { kind: "group", attr: "dance" }, { kind: "rest" }, { kind: "group", attr: "dance" }, { kind: "class", attr: "vocal" }, { kind: "group", attr: "dance" },
  { kind: "job", jobId: "lab", daysLeft: 2 }, { kind: "rest" }, { kind: "group", attr: "rap" }, { kind: "group", attr: "rap" },
];

const ATTR_ORDER: Attr[] = ["vocal", "dance", "rap", "visual", "charisma", "variety"];
const trainees = (n: number, day: number, doing: Activity[] = DOING): Trainee[] => PEOPLE.slice(0, n).map(([name, origin, face, traits, energy, mood, v], i) => ({
  id: `lab-${i}`, name, origin, age: 15 + (i % 5), potential: 78, energy, mood, traits, look: look(face), activity: doing[i],
  attrs: Object.fromEntries(ATTR_ORDER.map((a, k) => [a, v[k]])) as Record<Attr, number>,
  // The newest one still hides her personality.
  joinedDay: i === n - 1 ? day - 6 : 0, batch: 0,
}));
const teacher = (role: Teacher["role"], name: string): Teacher => ({ id: `lab-${role}`, name, role, level: 2, salary: 2 * M, teaching: false });
const T = { dance: teacher("dance", "Lee Dongmin"), vocal: teacher("vocal", "Choi Hana"), rap: teacher("rap", "Oh Taeyang") };

const base = (day: number): GameState => ({
  ...newGame(), seed: 7, step: "hub", agencyName: "Luna", managerName: "Lab", day, tutorial: "done",
  objectives: { teacher: true, week: true, job: true }, seen: ["tutorialDone", "vanta", "invite", "showcase"],
  helpSeen: ["event", "proposal", "tip", "audition", "nationalOpen", "loanSoon", "tired", "money", "building", "jobsRank", "auditionsTab", "goalsTab", "speedKeys", "mentor"],
  popups: false, jobs: [],
});

export type Scenario = "fase0" | "fase1" | "obra" | "tudo";
export const SCENARIOS: { id: Scenario; pt: string; en: string }[] = [
  { id: "fase0", pt: "Fase 0 · dia 35", en: "Phase 0 · day 35" },
  { id: "fase1", pt: "Fase 1 · tudo fechado", en: "Phase 1 · all closed" },
  { id: "obra", pt: "Fase 1 · em obra", en: "Phase 1 · works" },
  { id: "tudo", pt: "Fase 1 · tudo pronto", en: "Phase 1 · all built" },
];

export function sampleGame(id: Scenario, night?: WorkId): GameState {
  if (id === "fase0") {
    const day = 35;
    return { ...base(day), money: 96 * M, fame: 12, fans: 640, teachers: [T.vocal], trainees: trainees(4, day, [{ kind: "train", attr: "vocal" }, { kind: "rest" }, { kind: "train", attr: "dance" }, { kind: "train", attr: "vocal" }]), harmony: 14 };
  }
  if (id === "fase1") {
    const day = 118;
    return { ...base(day), phase: 1, money: 58 * M, fame: 34, fans: 2650, teachers: [T.vocal, T.dance], trainees: trainees(7, day), harmony: 36 };
  }
  const day = 146;
  const people = trainees(9, day);
  const g: GameState = { ...base(day), phase: 1, money: 142 * M, fame: 61, fans: 8900, teachers: [T.vocal, T.dance, T.rap], trainees: people, harmony: 57 };
  // Most of them follow the plan today, so the cards show both cases (as planned, changed today).
  const today = (id: Scenario, w: WeekPlan): WeekPlan => w.map((b, i) => (i === weekdayOf(id === "obra" ? day : 236) ? { kind: "group", attr: "dance" } : b)) as WeekPlan;
  const week = today(id, presetWeek("balanced", people));
  if (id === "obra") {
    return { ...g, routine: { group: week, own: {}, byHand: { "lab-3": day } }, building: { done: ["cafe"], now: { id: night ?? "practice-dance", startDay: day - 6, endDay: day + 4 } },
      staff: [{ id: "tak-eunbyul", role: "choreographer", level: "C", salary: 3 * M, hiredDay: day - 20 }] };
  }
  return {
    ...g, day: 236, harmony: 84, money: 318 * M, trainees: people.map((t) => ({ ...t, joinedDay: 0 })),
    routine: { group: week, own: { "lab-3": presetWeek("light", [people[3]]).map((b, i) => (i === weekdayOf(236) ? { kind: "class", attr: "vocal" } : b)) as WeekPlan }, byHand: { "lab-0": 236 } },
    building: { done: [...WORKS], now: null },
    staff: [
      { id: "tak-eunbyul", role: "choreographer", level: "B", salary: 3 * M, hiredDay: 120 }, { id: "gil-dongpil", role: "producer", level: "A", salary: 7 * M, hiredDay: 150 },
      { id: "heo-miran", role: "stylist", level: "C", salary: 3 * M, hiredDay: 200 }, { id: "do-yeram", role: "social", level: "C", salary: 3 * M, hiredDay: 160 },
    ],
  };
}

/** Everybody rests: to see the dorm and the café full. */
export const allResting = (g: GameState): GameState => g.trainees.reduce((s, t) => setActivity(s, t.id, { kind: "rest" }), g);
