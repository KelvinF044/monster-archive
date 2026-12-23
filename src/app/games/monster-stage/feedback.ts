import { formatDate } from "./copy.ts";
import { getFeedbackCopy } from "./content/feedback-copy.ts";
import { dateOf, type GameState } from "./engine.ts";
import type { Locale } from "@/lib/i18n/config";

/**
 * The opinion card of the people who test the game (package P6). It only builds a text: the player copies it or shares
 * it with whoever sent the link. Nothing is sent or stored anywhere, and there is no name in it, not even of the agency.
 */
/** Which version of the game an opinion is about. Raised with each delivery. */
export const GAME_BUILD = "Fase 0 + 1 · P6";

export const FUN = [1, 2, 3, 4, 5] as const;
export type Fun = (typeof FUN)[number];
export const LEVELS = ["easy", "right", "hard"] as const;
export const TROUBLE = ["none", "odd", "frozen"] as const;
export const LOVED = ["stage", "girls", "stories", "agency", "road", "look"] as const;
export type Level = (typeof LEVELS)[number];
export type Trouble = (typeof TROUBLE)[number];
export type Loved = (typeof LOVED)[number];
export type Opinion = { fun?: Fun; level?: Level; trouble?: Trouble; loved: Loved[]; text: string };
export const NOTE_MAX = 600;

/** One tap is already an opinion. */
export const opinionReady = (o: Opinion) => Boolean(o.fun || o.level || o.trouble || o.loved.length || o.text.trim());

export function opinionText(o: Opinion, s: GameState, screen: string, locale: Locale) {
  const c = getFeedbackCopy(locale), r = c.report, line = (label: string, value: string | false | undefined) => (value ? [`${label}: ${value}`] : []);
  return [
    `Monster Stage (${GAME_BUILD})`,
    ...line(r.fun, o.fun && `${o.fun}/5, ${c.fun.options[o.fun - 1]}`),
    ...line(r.level, o.level && c.level.options[o.level]),
    ...line(r.trouble, o.trouble && c.trouble.options[o.trouble]),
    ...line(r.loved, o.loved.map((l) => c.loved.options[l]).join(", ")),
    ...line(r.text, o.text.trim().slice(0, NOTE_MAX)),
    `${r.where}: ${formatDate(dateOf(s.day), locale)}, ${r.numbers(s.trainees.length, s.evals?.length ?? 0, Math.round(s.fans))}`,
    `${r.screen}: ${screen}`,
  ].join("\n");
}
