"use client";

import { useSyncExternalStore } from "react";

type Images = Record<string, string>;

const NONE: Images = {};
let images = NONE;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  pending ??= fetch("/api/member-images")
    .then((response) => (response.ok ? response.json() : {}))
    .then((body: { images?: Images }) => {
      images = body.images ?? NONE;
      listeners.forEach((notify) => notify());
    })
    .catch(() => undefined);
  return () => { listeners.delete(listener); };
}

/**
 * Member photos for small avatars, loaded once per visit and shared by every component.
 * A part of the page that arrives after the photos still starts without them, like the server drew it.
 */
export function useMemberImages() {
  return useSyncExternalStore(subscribe, () => images, () => NONE);
}
