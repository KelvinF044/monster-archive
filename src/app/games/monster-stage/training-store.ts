export const trainingSeconds = 60;
export const trainingReward = 25;

export type StudioProgress = {
  xp: number;
  endsAt: number | null;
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

function readProgress(value: unknown): StudioProgress {
  const saved = value as Partial<StudioProgress> | null | undefined;
  return {
    xp: typeof saved?.xp === "number" && Number.isSafeInteger(saved.xp) && saved.xp >= 0 ? saved.xp : 0,
    endsAt: typeof saved?.endsAt === "number" && Number.isSafeInteger(saved.endsAt) && saved.endsAt > 0 ? saved.endsAt : null,
  };
}

async function accessProgress(update?: (current: StudioProgress) => StudioProgress) {
  const db = await openStudio();
  try {
    return await new Promise<{ progress: StudioProgress; awarded: boolean }>((resolve, reject) => {
      // A readwrite transaction serializes competing claims from different tabs.
      const tx = db.transaction(storeName, update ? "readwrite" : "readonly");
      const store = tx.objectStore(storeName);
      const request = store.get(progressKey);
      let result: { progress: StudioProgress; awarded: boolean };
      request.onsuccess = () => {
        const current = readProgress(request.result);
        const next = update ? update(current) : current;
        if (next !== current) store.put(next, progressKey);
        result = { progress: next, awarded: next.xp > current.xp };
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error ?? new Error("Studio storage aborted"));
    });
  } finally {
    db.close();
  }
}

export function loadStudioProgress() {
  return accessProgress();
}

export function startTraining() {
  return accessProgress((current) => current.endsAt === null
    ? { ...current, endsAt: Date.now() + trainingSeconds * 1000 }
    : current);
}

export function claimTraining(expectedEnd: number) {
  return accessProgress((current) => current.endsAt === expectedEnd && Date.now() >= expectedEnd
    ? { xp: current.xp + trainingReward, endsAt: null }
    : current);
}
