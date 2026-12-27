"use client";

import { useSyncExternalStore } from "react";

/**
 * A small choice kept in a cookie of this device, for what the server must already draw right (a closed card that
 * never flashes back). `initial` is the value the server read. Shared live between components.
 */
const EVENT = "ma-cookie-choice";
const TWO_MONTHS = 60 * 86400;

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    document.removeEventListener("visibilitychange", callback);
  };
}

const read = (name: string) => new RegExp(`(?:^|; )${name}=([\\w-]+)`).exec(document.cookie)?.[1] ?? "";

export function useCookieChoice(name: string, initial: string) {
  return useSyncExternalStore(subscribe, () => read(name), () => initial);
}

/** An empty value forgets the choice. */
export function saveCookieChoice(name: string, value: string) {
  document.cookie = `${name}=${value}; Path=/; Max-Age=${value ? TWO_MONTHS : 0}; SameSite=Lax`;
  window.dispatchEvent(new Event(EVENT));
}
