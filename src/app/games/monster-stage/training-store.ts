import { candidateIds, initialAttributes, isAttribute, isTraineeId, managerNameLimit } from "./roster";
import type { Attribute, TraineeId } from "./roster";
import { agendaLimit, applyRehearsals, trainingSeconds } from "./rehearsal";
import type { Agency, StudioProgress, Trainee, Training, TrainingPlan, TrainingReceipt } from "./rehearsal";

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
      xp: validInteger(trainee.xp) ? trainee.xp : 0,
      attributes: {
        vocal: validInteger(supplied?.vocal, base.vocal) ? supplied.vocal : base.vocal,
        dance: validInteger(supplied?.dance, base.dance) ? supplied.dance : base.dance,
        rap: validInteger(supplied?.rap, base.rap) ? supplied.rap : base.rap,
      },
    };
  }

  return { managerName: value.managerName, trainees: [readTrainee(first), readTrainee(second)], reserve };
}

function isPlan(value: unknown, agency: Agency | null): value is TrainingPlan {
  const plan = value as Partial<TrainingPlan> | null;
  return isAttribute(plan?.attribute) && Boolean(agency?.trainees.some(trainee => trainee.id === plan.traineeId));
}

function readProgress(value: unknown): StudioProgress {
  const saved = value as (Partial<StudioProgress> & {
    endsAt?: unknown;
    training?: Omit<Training, "startsAt"> | null;
    lastClaim?: TrainingReceipt | null;
  }) | null | undefined;
  const agency = readAgency(saved?.agency);
  const queue: Training[] = [];
  const duration = trainingSeconds * 1000;

  // The first Alpha stored only a deadline. The next version added the trainee and attribute.
  if (Array.isArray(saved?.queue)) {
    for (const session of saved.queue.slice(0, agendaLimit)) {
      if (session && typeof session.id === "string" && validInteger(session.startsAt) && validInteger(session.endsAt, session.startsAt + 1) &&
        (isPlan(session, agency) || (!agency && session.traineeId === "nari" && session.attribute === null))) {
        queue.push(session);
      }
    }
  } else if (validInteger(saved?.endsAt, 1)) {
    queue.push({ id: "legacy-" + saved.endsAt, startsAt: Math.max(0, saved.endsAt - duration), endsAt: saved.endsAt, traineeId: "nari", attribute: null });
  } else if (saved?.training && typeof saved.training.id === "string" && validInteger(saved.training.endsAt, 1) && isPlan(saved.training, agency)) {
    queue.push({ ...saved.training, startsAt: Math.max(0, saved.training.endsAt - duration) });
  }

  const past = Array.isArray(saved?.receipts) ? saved.receipts : [saved?.lastClaim];
  const receipts = past.slice(-agendaLimit).filter((receipt): receipt is TrainingReceipt => {
    const change = receipt?.change;
    return Boolean(receipt && typeof receipt.id === "string" && isTraineeId(receipt.traineeId) && validInteger(receipt.xp, 1) &&
      (change === null || (change && isAttribute(change.attribute) && validInteger(change.before) && validInteger(change.after, change.before + 1))));
  });
  const draft = Array.isArray(saved?.draft) ? saved.draft.slice(0, agendaLimit).filter(plan => isPlan(plan, agency)) : [];
  return {
    xp: validInteger(saved?.xp) ? saved.xp : 0,
    agency,
    mode: queue.length ? (saved?.mode === "agenda" ? "agenda" : "single") : null,
    draft,
    queue,
    receipts,
  };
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
    if (current.agency || current.queue.length || !name || name.length > managerNameLimit ||
      selection.length !== 2 || !isTraineeId(first) || !isTraineeId(second) || first === second) return current;

    const reserve = candidateIds.find(id => id !== first && id !== second);
    if (!reserve) return current;
    const agency: Agency = {
      managerName: name,
      trainees: [
        { id: first, xp: 0, attributes: initialAttributes(first) },
        { id: second, xp: 0, attributes: initialAttributes(second) },
      ],
      reserve,
    };
    return { ...current, agency };
  });
}

export function startTraining(traineeId: TraineeId, attribute: Attribute) {
  return accessProgress(current => {
    const plan = { traineeId, attribute };
    return current.queue.length || !isPlan(plan, current.agency) ? current : startQueue(current, [plan], "single");
  });
}

function sameDraft(current: TrainingPlan[], expected: TrainingPlan[]) {
  return current.length === expected.length && current.every((plan, i) =>
    plan.traineeId === expected[i].traineeId && plan.attribute === expected[i].attribute);
}

export function updateAgenda(expected: TrainingPlan[], draft: TrainingPlan[]) {
  return accessProgress(current => {
    if (current.queue.length || draft.length > agendaLimit || !sameDraft(current.draft, expected) ||
      draft.some(plan => !isPlan(plan, current.agency))) return current;
    return { ...current, draft };
  });
}

export function startAgenda(expected: TrainingPlan[]) {
  return accessProgress(current => {
    if (current.queue.length || !current.draft.length || !sameDraft(current.draft, expected)) return current;
    return { ...startQueue(current, current.draft, "agenda"), draft: [] };
  });
}

function startQueue(current: StudioProgress, plans: TrainingPlan[], mode: "single" | "agenda"): StudioProgress {
  const start = Date.now();
  const duration = trainingSeconds * 1000;
  return {
    ...current,
    mode,
    receipts: [],
    queue: plans.map((plan, index) => ({
      ...plan, id: crypto.randomUUID(), startsAt: start + index * duration, endsAt: start + (index + 1) * duration,
    })),
  };
}

export function claimRehearsals(ids: string[]) {
  return accessProgress(current => {
    const now = Date.now();
    const claimed = new Set(current.receipts.map(receipt => receipt.id));
    const ready = current.queue.filter(session => session.endsAt <= now && ids.includes(session.id) && !claimed.has(session.id));
    if (!ready.length) return current;

    const { xp, agency, receipts } = applyRehearsals(current, ready);
    const awarded = new Set(receipts.map(receipt => receipt.id));
    const queue = current.queue.filter(session => !awarded.has(session.id));
    return { ...current, xp, agency, queue, mode: queue.length ? current.mode : null, receipts: [...current.receipts, ...receipts] };
  });
}
