"use client";

import { useSyncExternalStore } from "react";

/** Which clock event times are shown in: the fan's own time zone or Korea (KST). Kept on the device. */
export type TimeMode = "local" | "kst";

const KEY = "ma-time-mode";
const CHANGE = "ma-time-mode-change";

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE, callback);
    window.removeEventListener("storage", callback);
  };
}
function read(): TimeMode {
  try { return window.localStorage.getItem(KEY) === "kst" ? "kst" : "local"; } catch { return "local"; }
}

export function useTimeMode() {
  const mode = useSyncExternalStore(subscribe, read, () => "local" as TimeMode);
  const setMode = (next: TimeMode) => {
    try { window.localStorage.setItem(KEY, next); } catch { /* private mode: the choice lasts for this page only */ }
    window.dispatchEvent(new Event(CHANGE));
  };
  return [mode, setMode] as const;
}

const subscribeZone = () => () => {};
const clientZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverZone = () => "";

/** The time zone to display: the device's zone, or Asia/Seoul when KST is chosen. Empty on the server. */
export function useDisplayZone() {
  const [mode] = useTimeMode();
  const zone = useSyncExternalStore(subscribeZone, clientZone, serverZone);
  return { mode, zone: mode === "kst" ? "Asia/Seoul" : zone };
}
