"use client";

import { useEffect, useSyncExternalStore } from "react";

import { NEW_YEAR_MIDNIGHT } from "@/lib/season";

type Moment = { year: number; forced: string | null };

const PREVIEW_WAIT_MS = 20_000;
const opened = Date.now();

/** Midnight of January 1 on this device's clock. In the preview of the turn, a few seconds after the page opened. */
export function newYearMidnight({ year, forced }: Moment) {
  return forced === NEW_YEAR_MIDNIGHT ? opened + PREVIEW_WAIT_MS : new Date(year, 0, 1).getTime();
}

function subscribe(callback: () => void) {
  const timer = window.setInterval(callback, 500);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", callback);
  };
}

/** True from midnight on, where the visitor is. `now` is the date of the page on the server: it uses Brasília's
    midnight until the browser takes over. */
export function useNewYearArrived({ year, now, forced }: Moment & { now: string }) {
  return useSyncExternalStore(
    subscribe,
    () => Date.now() >= newYearMidnight({ year, forced }),
    () => forced !== NEW_YEAR_MIDNIGHT && Date.parse(now) >= Date.parse(`${year}-01-01T00:00:00-03:00`),
  );
}

const SHOW_MS = 16_000;
/** Day (on this device's clock) of the last show seen in this browser. */
const SHOW_KEY = "ma-new-year-show";
let showUntil = 0;

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};

function lastShow() {
  try {
    return window.localStorage.getItem(SHOW_KEY);
  } catch {
    return null;
  }
}

/**
 * The big fireworks show: at the very turn of the year on any page and, from then until the theme ends, on the
 * first visit of each day to the Home in this browser. A page in the background waits until someone is looking.
 */
export function useNewYearShow({ year, forced }: Moment, home: boolean) {
  // Changes at midnight, when the day changes and when the page comes to the front.
  const day = useSyncExternalStore(
    subscribe,
    () => (document.visibilityState === "visible" && Date.now() >= newYearMidnight({ year, forced }) ? today() : ""),
    () => "",
  );

  useEffect(() => {
    if (!day || Date.now() < showUntil) return;
    const turning = Date.now() - newYearMidnight({ year, forced }) < SHOW_MS;
    if (!turning && !(home && lastShow() !== day)) return;
    showUntil = Date.now() + SHOW_MS;
    try {
      window.localStorage.setItem(SHOW_KEY, day);
    } catch { /* private mode: the show plays again on the next visit */ }
  }, [day, home, year, forced]);

  return useSyncExternalStore(subscribe, () => Date.now() < showUntil, () => false);
}
