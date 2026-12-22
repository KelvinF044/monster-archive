import type { GameState, Trainee } from "../engine";
import type { SceneLine } from "../content/phase1-scenes";
import { givenName } from "../stage/cast";

/** Who speaks in the tiny scenes of a room (works starting, opening) and of a pair. */
export type Cast = { n?: Trainee; o?: Trainee };
export type SpokenLine = { who: "narrator" | "mentor" | "rival" | "staff" | Trainee; name: string; text: string };

/** Two trainees for a scene, always the same ones for the same day and room. Whoever is out on a job stays out. */
export function castFor(game: GameState, salt: string): Cast {
  const here = game.trainees.filter((t) => t.activity.kind !== "job");
  const list = here.length > 1 ? here : game.trainees;
  let h = game.day;
  for (const ch of salt) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  if (!list.length) return {};
  const a = h % list.length;
  return { n: list[a], o: list[(a + 1 + (h % Math.max(1, list.length - 1))) % list.length] };
}

export function spokenLines(lines: SceneLine[], cast: Cast, vars: Record<string, string | number> = {}): SpokenLine[] {
  const words: Record<string, string | number> = { n: cast.n ? givenName(cast.n) : "", o: cast.o ? givenName(cast.o) : "", ...vars };
  return lines.map(([speaker, text]) => {
    const who = speaker === "mentor" ? "mentor" : speaker === "t" && cast.n ? cast.n : speaker === "o" && cast.o ? cast.o : "narrator";
    return { who, name: who === "mentor" ? "Han Seol" : who === "narrator" ? "" : givenName(who), text: fill(text, words) };
  });
}

/** Puts the values in the {placeholders} of the content files. */
export const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => String(vars[key] ?? all));
