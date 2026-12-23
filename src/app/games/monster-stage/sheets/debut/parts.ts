import { EXTRAS, PARTS, partScore, theSeven, type Extra, type Part, type Voices } from "../../debut";
import type { GameState } from "../../engine";

/** Who sings what while it is being decided: some parts still have nobody. */
export type Draft = { parts: Partial<Record<Part, string>>; extras: Partial<Record<Extra, string>> };
export type Slot = { kind: "part"; id: Part } | { kind: "extra"; id: Extra };
export const slotKey = (s: Slot) => `${s.kind}:${s.id}`;
export const slotOf = (key: string): Slot | null => { const [kind, id] = key.split(":"); return kind === "part" && PARTS.includes(id as Part) ? { kind, id: id as Part } : kind === "extra" && EXTRAS.includes(id as Extra) ? { kind, id: id as Extra } : null; };
export const SLOTS: Slot[] = [...PARTS.map((id) => ({ kind: "part" as const, id })), ...EXTRAS.map((id) => ({ kind: "extra" as const, id }))];

/** One colour for each part, the same on the strip, on the members and on the tape. The second voices are lighter. */
export const PART_TONE: Record<Part, string> = { opening: "#ffb648", verse: "#5fd4ff", rap: "#7ee787", pre: "#c79bff", chorus: "#ff6fae", bridge: "#8fa8ff", killing: "#ffe14a" };
export const EXTRA_TONE: Record<Extra, string> = { echo: "#c4eeff", harmony: "#ffc9e0", final: "#ffd9ae" };

export const singerOf = (d: Draft, s: Slot) => (s.kind === "part" ? d.parts[s.id] : d.extras[s.id]);
/** Each of the seven has one part: whoever had it takes the part that the new singer leaves (or none). */
export function assign(d: Draft, s: Slot, id: string): Draft {
  if (s.kind === "extra") return { ...d, extras: { ...d.extras, [s.id]: id } };
  const parts = { ...d.parts }, before = PARTS.find((p) => parts[p] === id), other = parts[s.id];
  if (before) { if (other && before !== s.id) parts[before] = other; else delete parts[before]; }
  parts[s.id] = id;
  return { ...d, parts };
}
export const missing = (d: Draft) => SLOTS.filter((s) => !singerOf(d, s));
export const whole = (d: Draft): Voices | null => (missing(d).length ? null : (d as Voices));
/** The one of the seven who fits a part best. */
export const bestFor = (g: GameState, part: Part) => theSeven(g).reduce((a, b) => (partScore(b, part) > partScore(a, part) ? b : a)).id;
