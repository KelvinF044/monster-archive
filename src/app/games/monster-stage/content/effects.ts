import type { Attr } from "../engine";

/**
 * Types shared by the Fase 1 content files. The story team writes what a choice does as data
 * (`effect`) next to the text the player reads (`hint`): programming applies the first, the player
 * reads the second, and tests/monster-stage-content.test.mjs checks that the numbers agree.
 * All values are proposals: whoever balances the game may change them, always in both places.
 */

export type RoomId = "studio" | "dorm" | "cafe" | "practice";
export type StaffRole = "choreographer" | "producer" | "stylist" | "social";

/** "current" = the attribute she is training now (or her weakest one), "weakest" = her lowest. */
export type AttrTarget = Attr | "current" | "weakest";
export type PersonEffect = { mood?: number; energy?: number; attrs?: Partial<Record<AttrTarget, number>> };

export type ChoiceEffect = {
  /** Millions of won. */
  money?: number;
  fame?: number;
  fans?: number;
  /** Audience anticipation, 0 to 100. */
  hype?: number;
  /** Group harmony, 0 to 100. */
  harmony?: number;
  /** The trainee in the scene, the second one, everybody, and everybody except the first. */
  t?: PersonEffect;
  o?: PersonEffect;
  all?: PersonEffect;
  others?: PersonEffect;
  /** Who loses today's training. */
  skipDay?: "t" | "both" | "all";
  /** What a number can't say (a delay, a later check). For the programmer, never shown. */
  rule?: string;
};
