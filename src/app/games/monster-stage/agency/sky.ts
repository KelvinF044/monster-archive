"use client";

import { useEffect, type RefObject } from "react";

import { REDUCED_MOTION_QUERY } from "../motion-tokens";

/**
 * Day and night in the agency. Every layer marked with `data-sky` (night, dusk or sun) only changes its
 * opacity, driven by the Web Animations API, so it runs outside the main thread. One turn follows the day
 * bar; on the fast speeds a turn takes several days, so the light never goes round in less than 10 s.
 */
export type SkyLayer = "night" | "dusk" | "sun";

const TURN_MS = 10_000;
const STEPS = 12;

const ease = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Strength of a layer at a moment of the turn: 0 is dawn, 0.35 is noon, 0.68 is sunset, 0.85 is night. */
export function skyAt(layer: SkyLayer, p: number) {
  if (layer === "night") return p < 0.4 ? 1 - ease(p, 0, 0.13) : ease(p, 0.62, 0.82);
  if (layer === "dusk") return p < 0.4 ? 0.5 * (1 - ease(p, 0.05, 0.2)) : ease(p, 0.48, 0.66) * (1 - ease(p, 0.7, 0.86));
  return ease(p, 0.06, 0.24) * (1 - ease(p, 0.5, 0.68));
}

export function useSky(root: RefObject<HTMLElement | null>, day: number, dayMs: number) {
  useEffect(() => {
    const box = root.current;
    if (!box || typeof box.animate !== "function" || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const layers = [...box.querySelectorAll<HTMLElement>("[data-sky]")];
    const mine = (el: HTMLElement) => el.getAnimations().filter((a) => a.id === "ms-sky");
    // Paused: the light stays as it is.
    if (dayMs <= 0) {
      layers.forEach((el) => mine(el).forEach((a) => a.pause()));
      return;
    }
    const days = Math.max(1, Math.round(TURN_MS / dayMs));
    const from = (day % days) / days;
    layers.forEach((el) => {
      const layer = el.dataset.sky as SkyLayer;
      const now = getComputedStyle(el).opacity;
      const frames: Keyframe[] = [{ opacity: now, offset: 0 }];
      for (let i = 1; i <= STEPS; i += 1) frames.push({ opacity: skyAt(layer, from + i / STEPS / days), offset: i / STEPS });
      mine(el).forEach((a) => a.cancel());
      el.animate(frames, { id: "ms-sky", duration: dayMs, fill: "forwards" });
    });
  }, [root, day, dayMs]);
}

/** Loops stop while the building is off screen or the browser tab is hidden (see .ms-agency[data-asleep] in game.css). */
export function useSleep(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const box = root.current;
    if (!box) return;
    let seen = true;
    const update = () => box.toggleAttribute("data-asleep", document.hidden || !seen);
    const eye = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; update(); });
    eye.observe(box);
    document.addEventListener("visibilitychange", update);
    return () => { eye.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [root]);
}
