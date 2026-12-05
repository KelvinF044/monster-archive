import type { Demo, Recording } from "./demo";
import { attributeGain } from "./roster";
import type { Attribute, Attributes, TraineeId } from "./roster";

export const trainingSeconds = 60;
export const trainingReward = 25;
export const agendaLimit = 3;
export const managerLevelXp = 100;
export const idolLevelXp = 50;

export type Trainee = { id: TraineeId; attributes: Attributes; xp: number };
export type Agency = { managerName: string; trainees: [Trainee, Trainee]; reserve: TraineeId };
export type TrainingPlan = { traineeId: TraineeId; attribute: Attribute };

export type Training = {
  id: string;
  startsAt: number;
  endsAt: number;
  traineeId: TraineeId;
  attribute: Attribute | null;
};

type LevelChange = { before: number; after: number };

export type TrainingReceipt = {
  id: string;
  xp: number;
  traineeId: TraineeId;
  change: { attribute: Attribute; before: number; after: number } | null;
  levels?: { manager: LevelChange; idol: LevelChange | null };
};

export type StudioProgress = {
  xp: number;
  agency: Agency | null;
  mode: "single" | "agenda" | null;
  draft: TrainingPlan[];
  queue: Training[];
  receipts: TrainingReceipt[];
  recording: Recording | null;
  demo: Demo | null;
};

export function levelProgress(xp: number, threshold: number) {
  return { level: 1 + Math.floor(xp / threshold), progress: xp % threshold, threshold };
}

export function queueAt(queue: Training[], now: number) {
  const completed = queue.filter(session => session.endsAt <= now);
  const upcoming = queue.filter(session => session.endsAt > now);
  const next = upcoming[0];
  const active = next && next.startsAt <= now ? next : null;
  return { completed, upcoming, active };
}

export function applyRehearsals(progress: StudioProgress, sessions: Training[]) {
  let xp = progress.xp;
  let agency = progress.agency;
  const receipts: TrainingReceipt[] = [];

  for (const { id, traineeId, attribute } of sessions) {
    const managerBefore = levelProgress(xp, managerLevelXp).level;
    let change: TrainingReceipt["change"] = null;
    let idol: LevelChange | null = null;
    if (attribute !== null && agency) {
      const [first, second] = agency.trainees;
      const member = first.id === traineeId ? first : second.id === traineeId ? second : null;
      if (!member) continue;

      const before = member.attributes[attribute];
      const after = before + attributeGain(traineeId, attribute);
      const updated = { ...member, xp: member.xp + trainingReward, attributes: { ...member.attributes, [attribute]: after } };
      agency = { ...agency, trainees: first.id === traineeId ? [updated, second] : [first, updated] };
      change = { attribute, before, after };
      idol = { before: levelProgress(member.xp, idolLevelXp).level, after: levelProgress(updated.xp, idolLevelXp).level };
    } else if (attribute !== null) {
      continue;
    }
    xp += trainingReward;
    receipts.push({
      id, xp: trainingReward, traineeId, change,
      levels: { manager: { before: managerBefore, after: levelProgress(xp, managerLevelXp).level }, idol },
    });
  }

  return { xp, agency, receipts };
}
