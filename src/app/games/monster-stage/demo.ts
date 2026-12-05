import type { TraineeId } from "./roster";

export const recordingSeconds = 60;
export const arrangements = ["vocal", "rap"] as const;
export type Arrangement = typeof arrangements[number];

type Performer = { traineeId: TraineeId; attribute: number };

export type Recording = {
  id: string;
  arrangement: Arrangement;
  startsAt: number;
  endsAt: number;
  lead: Performer;
  support: Performer;
};

export type Demo = Recording & { score: number };

export function isArrangement(value: unknown): value is Arrangement {
  return value === "vocal" || value === "rap";
}

export function demoScore(lead: number, support: number) {
  return 2 * lead + support;
}
