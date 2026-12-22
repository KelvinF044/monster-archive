"use client";

import { useCallback, useSyncExternalStore } from "react";

// What the fan already packed, only on this device (no login): guide slug -> items marked (by their English text).
const KEY = "ma-show-checklist";
type Marks = Record<string, string[]>;
const EMPTY: Marks = {};
const NONE: string[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Marks } = { raw: null, value: EMPTY };

function read(): Marks {
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(KEY); } catch { return cache.value; }
  if (raw === cache.raw) return cache.value;
  let value: Marks = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) value = parsed as Marks;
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

export function useChecklist(slug: string) {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY);
  const marked = Array.isArray(all[slug]) ? all[slug] : NONE;
  const write = useCallback((items: string[]) => {
    const value = { ...read(), [slug]: items };
    const raw = JSON.stringify(value);
    try {
      window.localStorage.setItem(KEY, raw);
      cache = { raw, value };
    } catch {
      cache = { raw: null, value }; // private mode: marks last while the page is open
    }
    listeners.forEach((listener) => listener());
  }, [slug]);
  const toggle = useCallback((item: string) => {
    const current = read()[slug] ?? [];
    write(current.includes(item) ? current.filter((other) => other !== item) : [...current, item]);
  }, [slug, write]);
  const clear = useCallback(() => write([]), [write]);
  return { marked, toggle, clear };
}
