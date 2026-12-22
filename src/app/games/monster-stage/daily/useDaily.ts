"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { getArchiveDay } from "../../daily-archive/clock";
import { DAILY_KEY, NO_RECORD, dailyPuzzle, onDay, playTry, readRecord, type DailyRecord, type Guess } from "./rules";

const load = () => { try { return readRecord(window.localStorage.getItem(DAILY_KEY)); } catch { return NO_RECORD; } };
const save = (record: DailyRecord) => { try { window.localStorage.setItem(DAILY_KEY, JSON.stringify(record)); } catch { /* private mode or full storage: today still works, tomorrow it is forgotten */ } };

/**
 * The day and what this device remembers, both read in the browser only (the server does not know them, so the
 * first paint has no puzzle). When the day changes with the page open, `fresh` holds the new day: the player
 * decides when to go there. `fixed` opens another day, for tests.
 */
export function useDaily(fixed?: string) {
  const [day, setDay] = useState<string | null>(null);
  const [record, setRecord] = useState<DailyRecord>(NO_RECORD);
  const [fresh, setFresh] = useState<string | null>(null);

  const open = useCallback((next: string) => { setDay(next); setRecord(onDay(load(), next)); setFresh(null); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the browser clock and storage
  useEffect(() => open(fixed ?? getArchiveDay()), [fixed, open]);

  useEffect(() => {
    if (!day || fixed) return;
    const look = () => { const now = getArchiveDay(); if (now !== day) setFresh(now); };
    const timer = window.setInterval(look, 5000);
    document.addEventListener("visibilitychange", look);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", look); };
  }, [day, fixed]);

  // The same audition in another tab: both show the same tries.
  useEffect(() => {
    if (!day) return;
    const sync = (e: StorageEvent) => { if (e.key === DAILY_KEY) setRecord(onDay(readRecord(e.newValue), day)); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [day]);

  const puzzle = useMemo(() => (day ? dailyPuzzle(day) : null), [day]);
  const write = useCallback((next: DailyRecord) => { setRecord(next); save(next); }, []);
  const send = useCallback((guess: Guess) => { if (puzzle) write(playTry(record, puzzle, guess)); }, [puzzle, record, write]);
  const learn = useCallback(() => write({ ...record, how: true }), [record, write]);
  return { day, puzzle, record, fresh, open, send, learn };
}
