/**
 * Interface sounds. Files come from Kenney's "Interface Sounds" pack (CC0, see
 * public/games/monster-stage/sfx/LICENSE.txt), converted to small mono OGG with an MP3 fallback
 * for browsers without Ogg Vorbis. Original file for each sound:
 *   click      click_004       money-in   glass_002     money-out  drop_002
 *   hire       confirmation_001 reveal    maximize_003  week       bong_001
 *   eval-good  confirmation_004 eval-bad  minimize_003
 * Etapa R3 (scenes: audition cards, event stamps, evaluation result), from the same pack:
 *   reveal     maximize_003 (unchanged; a card turning over)
 *   rankHigh   maximize_005   (rising sparkle for an S or SS card)
 *   stamp      switch_003     (heavy thump of the outcome stamp)
 *   tick       tick_002       (very short tick while a score counts up; fine to repeat fast)
 *   fanfare    confirmation_002 (rising three-note chime for the result and the applause)
 */

export const SFX_FILES = {
  click: "click",
  moneyIn: "money-in",
  moneyOut: "money-out",
  hire: "hire",
  reveal: "reveal",
  week: "week",
  evalGood: "eval-good",
  evalBad: "eval-bad",
  rankHigh: "rank-high",
  stamp: "stamp",
  tick: "tick",
  fanfare: "fanfare",
} as const;

export type SfxName = keyof typeof SFX_FILES;

export const SFX_BASE = "/games/monster-stage/sfx/";

/** Per-sound gain on top of the player's volume, so the button click stays soft. */
export const SFX_GAIN: Record<SfxName, number> = {
  click: 0.45,
  moneyIn: 0.7,
  moneyOut: 0.6,
  hire: 0.8,
  reveal: 0.7,
  week: 0.7,
  evalGood: 0.85,
  evalBad: 0.7,
  rankHigh: 0.8,
  stamp: 0.75,
  tick: 0.35,
  fanfare: 0.85,
};

/** localStorage key for the player's sound preference: { muted, volume }. */
export const SFX_PREF_KEY = "monster-stage:sfx";
export const SFX_DEFAULT_VOLUME = 0.7;

export type SfxPref = { muted: boolean; volume: number };

export function readSfxPref(raw: string | null): SfxPref | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<SfxPref>;
    if (typeof p.muted !== "boolean") return null;
    const volume = typeof p.volume === "number" && Number.isFinite(p.volume) ? Math.min(1, Math.max(0, p.volume)) : SFX_DEFAULT_VOLUME;
    return { muted: p.muted, volume };
  } catch {
    return null;
  }
}

/** Phones and tablets start muted (small screen or touch pointer); computers start with sound. */
export function soundOffByDefault(win: Pick<Window, "innerWidth" | "matchMedia">) {
  return win.innerWidth < 1024 || win.matchMedia("(pointer: coarse)").matches;
}
