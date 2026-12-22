import type { Locale } from "@/lib/i18n/config";

import type { Trait } from "../engine";
import type { ReplyEffect } from "./messages";

/**
 * Group chat of the trainees (package P3): the player is in it and mostly watches them talk.
 * Two or three of them speak, in slots a, b and c; the rules put real names in the slots.
 * The player can answer with one of two short lines, or just read.
 *
 * Placeholders: {a} {b} {c} who speaks, {m} the manager, {o} who the story is about (not speaking).
 * Sizes: 3 to 7 bubbles up to 80 characters, replies up to 24. Same rules of content/messages.ts for PT.
 */

export type GroupTrigger =
  | "groupStart" | "newcomer" | "farewell" | "streetGood" | "streetBad" | "showcaseWait" | "showcaseDone" | "evalWait" | "evalDone"
  | "cafeOpen" | "dormOpen" | "studioOpen" | "socialNight" | "christmas" | "newYear" | "ygNews" | "rain" | "everybodyTired" | "quietWeek";

export type Slot = "a" | "b" | "c";
export type GroupLine = [Slot, string];
export type GroupReply = { label: string; after: GroupLine[] };

export type GroupChat = {
  id: string;
  trigger: GroupTrigger;
  repeat: "once" | "repeatable";
  /** A slot that needs a personality. Slots without one take anybody. */
  casting?: Partial<Record<Slot, Trait[]>>;
  /** Effect on everybody in the chat, one per reply. */
  effects?: [ReplyEffect, ReplyEffect];
  text: Record<Locale, { lines: GroupLine[]; replies?: [GroupReply, GroupReply] }>;
};

export const GROUP_CHATS: GroupChat[] = [
  {
    id: "cafe-open", trigger: "cafeOpen", repeat: "once",
    effects: [{ mood: 2 }, { mood: 1, energy: 1 }],
    text: {
      "pt-BR": {
        lines: [["a", "GENTE"], ["a", "o café abriu"], ["b", "eu já tô aqui dentro"], ["c", "desde que horas??"], ["b", "desde ontem"]],
        replies: [
          { label: "A primeira rodada é minha", after: [["a", "{m} você acabou de virar lenda"]] },
          { label: "Deixem bolo pra mim", after: [["b", "sobre isso..."], ["c", "tinha bolo?"]] },
        ],
      },
      en: {
        lines: [["a", "GUYS"], ["a", "the café is open"], ["b", "I'm already inside"], ["c", "since when??"], ["b", "since yesterday"]],
        replies: [
          { label: "First round is on me", after: [["a", "{m} you just became a legend"]] },
          { label: "Save me some cake", after: [["b", "about that..."], ["c", "there was cake?"]] },
        ],
      },
    },
  },
];

export type GroupChatView = { id: string; lines: GroupLine[]; replies: { label: string; after: GroupLine[]; effect: ReplyEffect }[] };

/** A group chat ready to show: language picked and names filled in (unknown placeholders stay visible). */
export function getGroupChat(locale: Locale, id: string, vars: Partial<Record<"a" | "b" | "c" | "m" | "o", string>>): GroupChatView | null {
  const chat = GROUP_CHATS.find((c) => c.id === id);
  if (!chat) return null;
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (all, key: string) => (vars as Record<string, string | undefined>)[key] ?? all);
  const lines = (list: GroupLine[]) => list.map(([slot, text]): GroupLine => [slot, fill(text)]);
  const { lines: said, replies } = chat.text[locale];
  return { id, lines: lines(said), replies: (replies ?? []).map((r, i) => ({ label: r.label, after: lines(r.after), effect: chat.effects?.[i] ?? {} })) };
}
