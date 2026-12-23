import type { Locale } from "@/lib/i18n/config";

import type { Concept } from "../debut.ts";
import type { SongStyle } from "../stage/contract.ts";
import { songSheet } from "./road-copy.ts";

/**
 * Fase 2, package 1: the debut songs, one for each concept and composer (5 x 3). PROVISIONAL: the story team writes them.
 * The title is the same in every language. `lines`: what is on screen while each part is sung; the number of lines of
 * each part is fixed (it follows the music): opening 1, verse 2, rap 4, pre 1, chorus 3, bridge 2, killing 1.
 */
export type SingleSheet = {
  title: string; mood: string;
  lines: { opening: [string]; verse: [string, string]; rap: [string, string, string, string]; pre: [string]; chorus: [string, string, string]; bridge: [string, string]; killing: [string] };
};
export function singleSheet(locale: Locale, concept: Concept, style: SongStyle): SingleSheet {
  const { title, mood, chorus: [a, b, c, d] } = songSheet(locale, style, concept === "dreamy" || concept === "elegant" ? "night" : "dare", "voice");
  return { title, mood, lines: { opening: [a], verse: [a, b], rap: [a, b, c, d], pre: [c], chorus: [a, b, c], bridge: [b, c], killing: [d] } };
}
