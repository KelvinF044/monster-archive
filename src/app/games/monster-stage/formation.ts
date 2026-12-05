import type { Recording } from "./demo";
import type { StageCopy } from "./copy";
import type { Training } from "./rehearsal";
import { candidates } from "./roster";
import type { TraineeId } from "./roster";

export const managerColors = { color: "#a7c8e9", background: "#293748" };

export function traineeStatus(copy: StageCopy, id: TraineeId, active: Training | null, upcoming: Training[], completed: Training[], recording: Recording | null) {
  if (recording?.lead.traineeId === id) return copy.recording + " · " + copy.lead;
  if (recording?.support.traineeId === id) return copy.recording + " · " + copy.support;
  if (active?.traineeId === id) return copy.running;
  if (upcoming.some(session => session.traineeId === id)) return copy.queued;
  if (completed.some(session => session.traineeId === id)) return copy.rewardAvailable;
  return copy.ready;
}

export function characterName(id: "manager" | TraineeId, managerName: string) {
  return id === "manager" ? managerName : candidates[id].name;
}
