"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { recordingSeconds } from "./demo";
import { queueAt, trainingSeconds } from "./rehearsal";
import type { StudioProgress } from "./rehearsal";
import { loadStudioProgress, progressChannel } from "./training-store";

export default function useStudio() {
  const [progress, setProgress] = useState<StudioProgress | null>(null);
  const [now, setNow] = useState(0);
  const [storageError, setStorageError] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const revision = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const invalidate = useCallback(() => ++revision.current, []);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    const request = invalidate();
    try {
      const result = await loadStudioProgress();
      if (request !== revision.current) return;
      setProgress(result);
      setNow(Date.now());
      setStorageError(false);
    } catch {
      if (request === revision.current) setStorageError(true);
    }
  }, [invalidate]);

  useEffect(() => {
    const initialRead = window.setTimeout(refresh, 0);
    let updates: BroadcastChannel | null = null;
    if (typeof BroadcastChannel === "function") {
      try {
        updates = new BroadcastChannel(progressChannel);
      } catch {
        // IndexedDB still serializes rewards when tab notifications are unavailable.
      }
    }
    channel.current = updates;
    if (updates) updates.onmessage = () => void refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(initialRead);
      invalidate();
      channel.current = null;
      updates?.close();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [invalidate, refresh]);

  const timeline = queueAt(progress?.queue ?? [], now);
  const { active, upcoming } = timeline;
  const remaining = active ? Math.min(trainingSeconds, Math.max(0, Math.ceil((active.endsAt - now) / 1000))) : 0;
  const recording = progress?.recording ?? null;
  const recordingRemaining = recording ? Math.min(recordingSeconds, Math.max(0, Math.ceil((recording.endsAt - now) / 1000))) : 0;
  const finishing = recording !== null && recordingRemaining === 0;
  const agendaRemaining = Math.max(0, Math.ceil(((upcoming.at(-1)?.endsAt ?? now) - now) / 1000));
  const ticking = upcoming.length > 0 || recording !== null;

  useEffect(() => {
    if (!ticking) return;
    const interval = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(interval);
  }, [ticking]);

  useEffect(() => {
    if (!finishing || pending || storageError) return;
    const completion = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(completion);
  }, [finishing, pending, refresh, storageError]);

  async function save(mutate: () => Promise<StudioProgress>) {
    if (busy.current || !progress) return;
    busy.current = true;
    const request = invalidate();
    setPending(true);
    setStorageError(false);
    try {
      const result = await mutate();
      if (request !== revision.current) return;
      setProgress(result);
      setNow(Date.now());
      channel.current?.postMessage("updated");
      return result;
    } catch {
      if (request === revision.current) setStorageError(true);
    } finally {
      busy.current = false;
      if (request === revision.current) setPending(false);
    }
  }

  return { progress, storageError, pending, remaining, recordingRemaining, agendaRemaining, timeline, save, refresh };
}

export function formatClock(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  return minutes + ":" + (seconds % 60).toString().padStart(2, "0");
}
