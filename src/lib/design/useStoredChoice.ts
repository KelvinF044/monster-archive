"use client";

import { useSyncExternalStore } from "react";

/** A small choice kept on this device (localStorage) and shared live between components and tabs. */
export function createStoredChoice<T extends string>(key: string, fallback: T, valid: (value: string) => value is T) {
  const event = `${key}-change`;
  const subscribe = (callback: () => void) => {
    window.addEventListener(event, callback);
    window.addEventListener("storage", callback);
    return () => {
      window.removeEventListener(event, callback);
      window.removeEventListener("storage", callback);
    };
  };
  const read = (): T => {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null && valid(value) ? value : fallback;
    } catch {
      return fallback;
    }
  };
  const write = (value: T) => {
    try {
      if (value === fallback) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch { /* private mode: lasts for this page only */ }
    window.dispatchEvent(new Event(event));
  };
  return function useStoredChoice() {
    const value = useSyncExternalStore(subscribe, read, () => fallback);
    return [value, write] as const;
  };
}
