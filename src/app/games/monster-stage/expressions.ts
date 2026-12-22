/**
 * The five faces a trainee can make (package P3), read from her mood and energy so the player sees
 * how she is before reading a number. The pictures are the same 33 illustrations with eyes and mouth
 * repainted by scripts/monster-stage-expressions.py: same size, same position, pixel by pixel.
 */

import type { Trainee } from "./engine";

export const EXPRESSIONS = ["normal", "happy", "excited", "tired", "sad"] as const;
export type Expression = (typeof EXPRESSIONS)[number];

/** Tired wins over everything: it is the one the player can act on today. */
export function expressionOf(t: Pick<Trainee, "energy" | "mood">): Expression {
  if (t.energy < 25) return "tired";
  if (t.mood < 35) return "sad";
  if (t.mood >= 85 && t.energy >= 50) return "excited";
  if (t.mood >= 65) return "happy";
  return "normal";
}
