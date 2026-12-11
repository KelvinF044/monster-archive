import { getPreviousDay } from "./clock";

export type ArchiveWin = { day: string; title: string; attempts: number };

const keyPrefix = "monster-daily-archive-win:";
const winsChanged = "daily-archive-wins-changed";
const memoryWins = new Map<string, ArchiveWin>();

function readWin(day: string, value: string | null): ArchiveWin | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) return null;

  try {
    const win = JSON.parse(value) as Partial<ArchiveWin> | null;
    if (typeof win?.title !== "string" || !win.title.trim() ||
        typeof win.attempts !== "number" || !Number.isSafeInteger(win.attempts) || win.attempts < 1) return null;
    return { day, title: win.title, attempts: win.attempts };
  } catch {
    return null;
  }
}

export function getWinsSnapshot() {
  const wins = new Map(memoryWins);
  try {
    const storage = window.localStorage;
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(keyPrefix)) continue;
      const win = readWin(key.slice(keyPrefix.length), storage.getItem(key));
      if (win) wins.set(win.day, win);
    }
  } catch {
    // Storage can be disabled by the browser. Session wins still count.
  }
  return JSON.stringify([...wins.values()].sort((a, b) => b.day.localeCompare(a.day)));
}

export function getServerWinsSnapshot() {
  return "[]";
}

export function subscribeToWins(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(keyPrefix)) listener();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(winsChanged, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(winsChanged, listener);
  };
}

export function recordWin(win: ArchiveWin) {
  if (memoryWins.has(win.day)) return;
  const key = keyPrefix + win.day;
  try {
    const storage = window.localStorage;
    if (readWin(win.day, storage.getItem(key))) return;
    storage.setItem(key, JSON.stringify({ title: win.title, attempts: win.attempts }));
  } catch {
    memoryWins.set(win.day, win);
  }
  window.dispatchEvent(new Event(winsChanged));
}

export function getWinStats(history: ArchiveWin[], today: string) {
  let streak = 0;
  let longest = 0;
  let attempts = 0;
  let previous: string | undefined;

  // The snapshot is newest first. Walk it forward in calendar order.
  for (let i = history.length - 1; i >= 0; i--) {
    const win = history[i];
    streak = previous === getPreviousDay(win.day) ? streak + 1 : 1;
    longest = Math.max(longest, streak);
    attempts += win.attempts;
    previous = win.day;
  }

  return {
    total: history.length,
    current: previous === today || previous === getPreviousDay(today) ? streak : 0,
    longest,
    average: history.length ? attempts / history.length : null,
  };
}

/** Joins this browser's wins with the ones saved on the account (account wins first), newest first. */
export function mergeWins(local: ArchiveWin[], account: ArchiveWin[] | null) {
  const byDay = new Map(local.map((win) => [win.day, win]));
  for (const win of account ?? []) byDay.set(win.day, win);
  return [...byDay.values()].sort((a, b) => b.day.localeCompare(a.day));
}
