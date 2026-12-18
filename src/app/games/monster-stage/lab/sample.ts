import type { Look, Trainee } from "../engine";

/** Fixed example data for the visual lab (never saved, never random). */

const look = (face: number): Look => ({ skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0, face });

/** Day used by the lab: some trainees already show their traits, one still hides them. */
export const LAB_DAY = 20;

export const LAB_TRAINEES: Trainee[] = [
  {
    id: "lab-1", name: "Hwang Chaewon", origin: "kr", age: 17, potential: 81, energy: 82, mood: 70,
    attrs: { vocal: 64, dance: 60, rap: 75, visual: 83, charisma: 62, variety: 69 },
    look: look(2), activity: { kind: "train", attr: "dance" }, traits: ["hardworking", "cheerful"],
    focus: { attr: "dance", until: LAB_DAY + 2 }, joinedDay: 0, batch: 0,
  },
  {
    id: "lab-2", name: "Kim Sumin", origin: "kr", age: 18, potential: 77, energy: 24, mood: 41,
    attrs: { vocal: 85, dance: 70, rap: 65, visual: 70, charisma: 68, variety: 69 },
    look: look(23), activity: { kind: "train", attr: "vocal" }, traits: ["perfectionist", "sensitive"],
    joinedDay: 0, batch: 0,
  },
  {
    id: "lab-3", name: "Yoon Eunbi", origin: "kr", age: 15, potential: 56, energy: 100, mood: 75,
    attrs: { vocal: 15, dance: 17, rap: 15, visual: 32, charisma: 29, variety: 37 },
    look: look(12), activity: { kind: "rest" }, traits: ["shy", "natural"],
    joinedDay: 15, batch: 1,
  },
  {
    id: "lab-4", name: "Mariana Costa", origin: "br", age: 16, potential: 68, energy: 58, mood: 88,
    attrs: { vocal: 48, dance: 66, rap: 41, visual: 52, charisma: 71, variety: 63 },
    look: look(16), activity: { kind: "job", jobId: "lab-job", daysLeft: 2 }, traits: ["competitive", "cheerful"],
    joinedDay: 0, batch: 0,
  },
];

export const LAB_RESOURCES = { money: 186_400_000, fame: 42, fans: 1280, members: 4, maxMembers: 7 };
