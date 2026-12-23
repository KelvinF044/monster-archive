/** The player's last choices for the stage, kept on this device (not in the save). */

import type { StageLevel, StageMode } from "./contract.ts";

export const STAGE_PREFS_KEY = "monster-stage:stage";
export const OFFSET_MAX = 200;
export const OFFSET_STEP = 10;

export type StagePrefs = {
  level: StageLevel;
  mode: StageMode;
  /** Trainee who had the killing part last time. */
  killing: string | null;
  /** How late the sound arrives, in ms (Bluetooth headphones). Negative: early. */
  offset: number;
  /** Already played once: the "how to play" lines start closed. */
  played: boolean;
  /** Lighter picture: chosen by the player, or set when the graphics card gave up once. */
  light: boolean;
};

export const STAGE_PREFS: StagePrefs = { level: "easy", mode: "play", killing: null, offset: 0, played: false, light: false };

export const clampOffset = (ms: number) => Math.max(-OFFSET_MAX, Math.min(OFFSET_MAX, Math.round(ms / OFFSET_STEP) * OFFSET_STEP)) || 0;

export function readStagePrefs(raw: string | null): StagePrefs {
  try {
    const p = JSON.parse(raw ?? "") as Partial<StagePrefs> | null;
    if (!p || typeof p !== "object") return STAGE_PREFS;
    return {
      level: p.level === "normal" ? "normal" : "easy",
      mode: p.mode === "auto" ? "auto" : "play",
      killing: typeof p.killing === "string" ? p.killing : null,
      offset: typeof p.offset === "number" && Number.isFinite(p.offset) ? clampOffset(p.offset) : 0,
      played: p.played === true,
      light: p.light === true,
    };
  } catch {
    return STAGE_PREFS;
  }
}

export function loadStagePrefs(): StagePrefs {
  try {
    return readStagePrefs(window.localStorage.getItem(STAGE_PREFS_KEY));
  } catch {
    return STAGE_PREFS;
  }
}

export function saveStagePrefs(change: Partial<StagePrefs>) {
  try {
    window.localStorage.setItem(STAGE_PREFS_KEY, JSON.stringify({ ...loadStagePrefs(), ...change }));
  } catch {
    // Private mode or full storage: the choice just won't be remembered.
  }
}
