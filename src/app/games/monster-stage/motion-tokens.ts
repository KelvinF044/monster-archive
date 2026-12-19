/**
 * Monster Stage motion tokens: one source for durations and curves, shared by Motion (interface)
 * and GSAP (scenes). Same values as the --ms-* variables in game.css and the visual guide
 * (docs/monster-stage/guia-visual.md). No library import here, so it works before and after
 * motion/gsap are installed.
 */

/** Seconds (Motion and GSAP both use seconds). */
export const DUR = {
  /** Press feedback, toggles. */
  tap: 0.12,
  /** Chips, tab pill, small state changes. */
  ui: 0.2,
  /** Cards, panels and modals coming in. */
  panel: 0.28,
  /** Anything leaving: always faster than coming in. */
  exit: 0.18,
  /** Numbers counting up in the resource bar. */
  count: 0.6,
  /** Reduced motion: short cross-fade only. */
  reduced: 0.15,
} as const;

/** Cubic-bezier curves as arrays (Motion `ease`) and as CSS strings. */
export const EASE = {
  out: [0.22, 1, 0.36, 1],
  in: [0.55, 0, 1, 0.45],
  inOut: [0.65, 0, 0.35, 1],
  back: [0.34, 1.56, 0.64, 1],
} as const;

/** Motion springs (no bounce on layout, a little on playful pops). */
export const SPRING = {
  /** Sliding tab pill, list reorder, card expand. */
  layout: { type: "spring", stiffness: 420, damping: 36, mass: 0.9 },
  /** Badge or number "pop" after a gain. */
  pop: { type: "spring", stiffness: 520, damping: 22 },
  /** Modal entering. */
  modal: { type: "spring", stiffness: 360, damping: 32 },
} as const;

/** GSAP ease names (core eases only, all free). */
export const GSAP_EASE = {
  out: "power3.out",
  in: "power2.in",
  inOut: "power2.inOut",
  reveal: "expo.out",
  stamp: "back.out(2)",
} as const;

/** Audition card reveal (seconds): one card at a time, ~1.7 s each, five cards in about 9 s. */
export const REVEAL = {
  /** Wait before the first card. */
  start: 0.35,
  /** The card breathes and its hint glow grows before turning (longer for S / SS). */
  anticipate: 0.55,
  anticipateHigh: 1.05,
  /** Turn to the edge, then the front comes round: about 1 s in all. */
  flipIn: 0.45,
  flipOut: 0.6,
  /** Pause after a card lands before the next one starts. */
  gap: 0.25,
  /** Extra moment on screen for an S / SS card. */
  highHold: 0.45,
  /** Speed-up when the player taps a card that is still turning or face down. */
  hurry: 3.5,
  /** CSS perspective in px for the turn (set once, never tweened). */
  perspective: 1100,
} as const;

/** Upper limits for particles (confetti, sparkles) by screen. */
export const PARTICLES = { phone: 12, computer: 24 } as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
