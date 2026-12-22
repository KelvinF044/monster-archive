import type { Locale } from "@/lib/i18n/config";

import type { MemoryId } from "../memories";

/**
 * Texts of the memory album (package P3). Each photo has a title, a caption (written by hand under
 * the photo, the manager remembering) and a hint for the empty frame, which never spoils the story.
 *
 * Placeholders in captions: {n} {o} {p} the first three people of the photo, {names} everybody,
 * {agency}, {m} the manager, and the facts of memories.ts: {grade} {client} {song} {staff} {room}.
 * `left` is the other caption of the Vanta memory, when she went away.
 * Sizes: title up to 28 characters, caption up to 110, hint up to 70.
 */
export type MemoryText = { title: string; caption: string; hint: string; left?: string };

const PT: Partial<Record<MemoryId, MemoryText>> = {
  opening: { title: "A chave da porta", caption: "O estúdio velho da Han Seol, uma placa nova e nenhuma ideia do que vinha depois.", hint: "O primeiro dia da {agency}." },
};
const EN: Partial<Record<MemoryId, MemoryText>> = {
  opening: { title: "The key to the door", caption: "Han Seol's old studio, a new sign and no idea of what came next.", hint: "The first day of {agency}." },
};

export function getMemoryText(locale: Locale, id: MemoryId, vars: Record<string, string | number | undefined> = {}): MemoryText {
  const raw = (locale === "pt-BR" ? PT : EN)[id] ?? { title: id, caption: "", hint: "" };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (all, key: string) => String(vars[key] ?? all));
  return { title: fill(raw.title), caption: fill(raw.caption), hint: fill(raw.hint), ...(raw.left ? { left: fill(raw.left) } : {}) };
}
