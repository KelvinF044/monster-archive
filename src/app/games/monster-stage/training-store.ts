import { attributeGain, candidateIds, initialAttributes, isAttribute, isTraineeId, managerNameLimit } from "./roster";
import type { Attribute, Attributes, TraineeId } from "./roster";

export const trainingSeconds = 60;
export const trainingReward = 25;

export type Trainee = {
  id: TraineeId;
  attributes: Attributes;
};

export type Agency = {
  managerName: string;
  trainees: [Trainee, Trainee];
  reserve: TraineeId;
};

type Training = {
  id: string;
  endsAt: number;
  traineeId: TraineeId;
  attribute: Attribute | null;
};

export type TrainingReceipt = {
  id: string;
  xp: number;
  traineeId: TraineeId;
  change: { attribute: Attribute; before: number; after: number } | null;
};

export type StudioProgress = {
  xp: number;
  agency: Agency | null;
  training: Training | null;
  lastClaim: TrainingReceipt | null;
};

const databaseName = "monster-stage-alpha";
const storeName = "studio";
const progressKey = "progress";
export const progressChannel = "monster-stage-progress";

function openStudio(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function validInteger(value: unknown, minimum = 0): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum;
}

function readAgency(value: Agency | null | undefined): Agency | null {
  if (typeof value?.managerName !== "string" || !value.managerName.trim() || !Array.isArray(value.trainees) || value.trainees.length !== 2) return null;
  const [first, second] = value.trainees;
  if (!isTraineeId(first?.id) || !isTraineeId(second?.id) || first.id === second.id) return null;
  const reserve = candidateIds.find(id => id !== first.id && id !== second.id);
  if (!reserve) return null;

  function readTrainee(trainee: Trainee): Trainee {
    const base = initialAttributes(trainee.id);
    const supplied = trainee.attributes;
    return {
      id: trainee.id,
      attributes: {
        vocal: validInteger(supplied?.vocal, base.vocal) ? supplied.vocal : base.vocal,
        dance: validInteger(supplied?.dance, base.dance) ? supplied.dance : base.dance,
        rap: validInteger(supplied?.rap, base.rap) ? supplied.rap : base.rap,
      },
    };
  }

  return { managerName: value.managerName, trainees: [readTrainee(first), readTrainee(second)], reserve };
}

function readProgress(value: unknown): StudioProgress {
  const saved = value as (Partial<StudioProgress> & { endsAt?: unknown }) | null | undefined;
  const agency = readAgency(saved?.agency);
  const previous = saved?.training;
  // Earlier previews stored only the deadline. This cycle still belongs to Nari and awards the original XP.
  let training: Training | null = null;
  if (validInteger(saved?.endsAt, 1)) {
    training = { id: "legacy-" + saved.endsAt, endsAt: saved.endsAt, traineeId: "nari", attribute: null };
  } else if (previous && typeof previous.id === "string" && validInteger(previous.endsAt, 1) &&
    isAttribute(previous.attribute) && agency?.trainees.some(trainee => trainee.id === previous.traineeId)) {
    training = previous;
  }

  const receipt = saved?.lastClaim;
  const change = receipt?.change;
  const lastClaim = receipt && typeof receipt.id === "string" && isTraineeId(receipt.traineeId) && validInteger(receipt.xp, 1) &&
    (change === null || (change && isAttribute(change.attribute) && validInteger(change.before) && validInteger(change.after, change.before + 1)))
    ? receipt : null;

  return { xp: validInteger(saved?.xp) ? saved.xp : 0, agency, training, lastClaim };
}

async function accessProgress(update?: (current: StudioProgress) => StudioProgress) {
  const db = await openStudio();
  try {
    return await new Promise<StudioProgress>((resolve, reject) => {
      // The same transaction reads, validates and awards a claim across all open tabs.
      const transaction = db.transaction(storeName, update ? "readwrite" : "readonly");
      const store = transaction.objectStore(storeName);
      const request = store.get(progressKey);
      let result: StudioProgress;
      request.onsuccess = () => {
        const current = readProgress(request.result);
        result = update ? update(current) : current;
        if (result !== current) store.put(result, progressKey);
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error ?? new Error("Studio storage aborted"));
    });
  } finally {
    db.close();
  }
}

export function loadStudioProgress() {
  return accessProgress();
}

export function createAgency(managerName: string, selection: readonly TraineeId[]) {
  return accessProgress(current => {
    const name = managerName.trim();
    const [first, second] = selection;
    if (current.agency || current.training || !name || name.length > managerNameLimit ||
      selection.length !== 2 || !isTraineeId(first) || !isTraineeId(second) || first === second) return current;

    const reserve = candidateIds.find(id => id !== first && id !== second);
    if (!reserve) return current;
    const agency: Agency = {
      managerName: name,
      trainees: [
        { id: first, attributes: initialAttributes(first) },
        { id: second, attributes: initialAttributes(second) },
      ],
      reserve,
    };
    return { ...current, agency };
  });
}

export function startTraining(traineeId: TraineeId, attribute: Attribute) {
  return accessProgress(current => {
    if (current.training || !isAttribute(attribute) || !current.agency?.trainees.some(trainee => trainee.id === traineeId)) return current;
    const training = { id: crypto.randomUUID(), endsAt: Date.now() + trainingSeconds * 1000, traineeId, attribute };
    return { ...current, training };
  });
}

export function claimTraining(id: string) {
  return accessProgress(current => {
    const { training } = current;
    if (!training || training.id !== id || Date.now() < training.endsAt || current.lastClaim?.id === id) return current;

    const { traineeId, attribute } = training;
    let agency = current.agency;
    let change: TrainingReceipt["change"] = null;
    if (attribute !== null) {
      const trainee = agency?.trainees.find(member => member.id === traineeId);
      if (!agency || !trainee) return current;
      const before = trainee.attributes[attribute];
      const after = before + attributeGain(traineeId, attribute);
      const updated = { ...trainee, attributes: { ...trainee.attributes, [attribute]: after } };
      const [first, second] = agency.trainees;
      agency = { ...agency, trainees: first.id === traineeId ? [updated, second] : [first, updated] };
      change = { attribute, before, after };
    }

    return {
      agency,
      training: null,
      xp: current.xp + trainingReward,
      lastClaim: { id, traineeId, xp: trainingReward, change },
    };
  });
}
