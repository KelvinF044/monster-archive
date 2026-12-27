"use client";

import { useSyncExternalStore } from "react";

import { NEW_YEAR_MIDNIGHT } from "@/lib/season";

/** The turn of the year in the visitor's own time zone: before it, the first seconds after it (the big show) and after. */
export type NewYearPhase = "before" | "midnight" | "after";

const SHOW_MS = 16_000;
const PREVIEW_WAIT_MS = 20_000;
const opened = Date.now();

/** Midnight of January 1 on this device's clock. In the preview of the turn, a few seconds after the page opened. */
export function newYearMidnight(year: number, forced: string | null) {
  return forced === NEW_YEAR_MIDNIGHT ? opened + PREVIEW_WAIT_MS : new Date(year, 0, 1).getTime();
}

const subscribe = (callback: () => void) => {
  const timer = window.setInterval(callback, 500);
  return () => window.clearInterval(timer);
};

/** `now` is the date of the page on the server: it uses Brasília's midnight until the browser takes over. */
export function useNewYearPhase({ year, now, forced }: { year: number; now: string; forced: string | null }): NewYearPhase {
  return useSyncExternalStore(
    subscribe,
    () => {
      const passed = Date.now() - newYearMidnight(year, forced);
      return passed < 0 ? "before" : passed < SHOW_MS ? "midnight" : "after";
    },
    () => (forced !== NEW_YEAR_MIDNIGHT && Date.parse(now) >= Date.parse(`${year}-01-01T00:00:00-03:00`) ? "after" : "before"),
  );
}
