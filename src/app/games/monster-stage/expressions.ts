/**
 * The five faces a trainee can make (package P3), read from her mood and energy so the player sees
 * how she is before reading a number. Each picture has only the repainted eyes, brows and mouth, clear
 * everywhere else, made by scripts/monster-stage-expressions.py: it goes over the illustration (or its
 * cutout), same size, same position, pixel by pixel.
 */

import type { Trainee } from "./engine";

export const EXPRESSIONS = ["normal", "happy", "excited", "tired", "sad"] as const;
export type Expression = (typeof EXPRESSIONS)[number];

/**
 * Faces (0-based, as in faceOf) whose repainted picture does not look right: they stay as they are for
 * that expression. Empty: all 33 faces were checked, one by one, in the four expressions.
 */
export const EXPRESSION_FALLBACK: Partial<Record<number, readonly Expression[]>> = {};

/** An empty picture with the size of the portraits (448x608). */
export const NO_EXPRESSION = "data:image/webp;base64,UklGRiwAAABXRUJQVlA4TB8AAAAvv8GXEAcQEREQkCT93x8Y0f+M//znP//5z3/+83+DAA==";

/** The eyes, brows and mouth of an expression, to lay over the portrait or the cutout of the same face. */
export function expressionSrc(face: number, expression: Expression): string {
  if (expression === "normal" || EXPRESSION_FALLBACK[face]?.includes(expression)) return NO_EXPRESSION;
  return `/games/monster-stage/expressions/f${String(face + 1).padStart(2, "0")}-${expression}.webp`;
}

/** Tired wins over everything: it is the one the player can act on today. */
export function expressionOf(t: Pick<Trainee, "energy" | "mood">): Expression {
  if (t.energy < 25) return "tired";
  if (t.mood < 35) return "sad";
  if (t.mood >= 85 && t.energy >= 50) return "excited";
  if (t.mood >= 65) return "happy";
  return "normal";
}
