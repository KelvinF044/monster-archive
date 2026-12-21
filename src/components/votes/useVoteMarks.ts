"use client";

import { useCallback, useSyncExternalStore } from "react";

import { toggleMark, type VoteMarks } from "@/lib/votes/time";

// "Votei hoje" lives only on this device (no login): campaign id -> last Korean day marked and streak.
const KEY = "ma-vote-marks";
const EMPTY: VoteMarks = {};
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: VoteMarks } = { raw: null, value: EMPTY };

function read(): VoteMarks {
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(KEY); } catch { raw = null; }
  if (raw === cache.raw) return cache.value;
  let value: VoteMarks = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) value = parsed as VoteMarks;
  } catch { value = EMPTY; }
  cache = { raw, value };
  return value;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => { if (event.key === KEY) callback(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(callback); window.removeEventListener("storage", onStorage); };
}

export function useVoteMarks() {
  const marks = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((id: string, today: string) => {
    const next = toggleMark(read(), id, today);
    // Keep only the campaigns marked in the last 60 days.
    const cutoff = new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);
    const kept = Object.fromEntries(Object.entries(next).filter(([, mark]) => mark.day >= cutoff));
    try { window.localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* private mode: nothing saved */ }
    listeners.forEach((listener) => listener());
  }, []);
  return [marks, toggle] as const;
}
