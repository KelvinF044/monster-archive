import { FACE_COUNT, type Look } from "./engine.ts";

/** Saves made before the illustrated portraits get a stable picture from their old look. */
export function faceOf(look: Look) {
  if (look.face !== undefined) return look.face % FACE_COUNT;
  return (look.skin * 131 + look.hair * 31 + look.hairStyle * 7 + look.outfit * 3 + look.eyes) % FACE_COUNT;
}
