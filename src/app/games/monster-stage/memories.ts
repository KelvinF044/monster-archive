/**
 * Memory album (package P3): moments of this save that became a photo. The photo is composed on
 * screen (memories/MemoryPhoto.tsx) from the room, the faces and the caption, so the save keeps only
 * who was there and when. The rules never read a memory: losing one changes nothing in the game.
 */

import type { GameState, Trainee } from "./engine";

export const MEMORY_IDS = [
  // Fase 0
  "opening", "firstThree", "firstJob", "firstStreet", "firstClick", "birthday", "lateNight", "vanta", "cafeOpen",
  "streetTop", "fullHouse", "christmas", "showcase", "showcaseTop", "newsDay",
  // Fase 1
  "newYear", "firstEval", "traineeOfMonth", "evalTop", "firstStaff", "staffStayed", "studioOpen", "dormOpen", "practiceOpen",
  "harmonyHigh", "fans3000",
] as const;
export type MemoryId = (typeof MEMORY_IDS)[number];

/** Name and face are copied: she may leave the agency, the photo stays. */
export type MemoryPerson = { id: string; name: string; face: number };

export type Memory = {
  id: MemoryId;
  day: number;
  /** Who is in the photo, the main one first. At most 7. Empty: only Han Seol or the place. */
  cast: MemoryPerson[];
  /** Small facts for the caption: grade, client, song, staff (StaffId), and choice ("stayed" | "left") for Vanta. */
  vars?: Record<string, string | number>;
  /** False until the player saw it: drives the small photo that pops up and the "new" mark. */
  seen: boolean;
};

/** Adds a memory once per save. Changes `next` in place. The base does nothing. */
export function remember(next: GameState, id: MemoryId, cast: Trainee[], vars?: Memory["vars"]): void {
  void next; void id; void cast; void vars;
}

export const memoryOf = (state: GameState, id: MemoryId) => state.memories?.find((m) => m.id === id) ?? null;
/** The oldest one the player has not seen: they pop up one at a time. */
export const newMemory = (state: GameState) => state.memories?.find((m) => !m.seen) ?? null;

export function seeMemories(state: GameState, ids?: MemoryId[]): GameState {
  if (!state.memories?.some((m) => !m.seen && (!ids || ids.includes(m.id)))) return state;
  return { ...state, memories: state.memories.map((m) => (!ids || ids.includes(m.id) ? { ...m, seen: true } : m)) };
}
