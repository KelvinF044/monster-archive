/**
 * Phone of the manager (package P3): chats with each trainee and the group chat.
 *
 * Texts live in content/messages.ts and content/group-chats.ts; the save keeps only ids and names, so
 * an old conversation reads the same after the player changes the language.
 *
 * A trigger never stops the clock and never needs an answer: a message left on "read" only feeds the
 * `longSilence` one later. Nothing here may use the game's own dice (state.seed): the phone has its
 * own, so the same save has the same economy with or without it.
 */

import type { GroupTrigger } from "./content/group-chats";
import type { MessageTrigger, MessageWhen } from "./content/messages";
import type { GameState } from "./engine";

/** Key of the group chat in `chats`; every other key is a trainee id. */
export const GROUP_CHAT = "group";

export type ChatVars = { o?: string; client?: string; attr?: string };

export type ChatEntry = {
  /** Grows by one per message, in any chat: orders the list and names the entry in answerChat. */
  n: number;
  day: number;
  /** Id in PHONE_MESSAGES or GROUP_CHATS. */
  id: string;
  vars?: ChatVars;
  /** Group chat only: names of who speaks, in the order of the slots a, b, c. */
  cast?: { id: string; name: string }[];
  /** Index of the reply the player picked. Undefined = not answered (or nothing to answer). */
  reply?: number;
};

export type ChatThread = {
  /** Who she is, kept because she may leave the agency and the chat stays. Empty for the group chat. */
  name: string;
  face: number | null;
  entries: ChatEntry[];
  /** `n` of the last entry the player saw. */
  readTo: number;
  /** She is not in the agency any more: the chat can be read, not answered. */
  gone?: boolean;
};

export type PhoneState = {
  chats: Record<string, ChatThread>;
  nextN: number;
  /** Ids of "once" messages already used, and the last id of each trigger (no repeats in a row). */
  used: string[];
  lastOf: Record<string, string>;
  /** Day of the last message of any kind: at most one new conversation per day. */
  lastDay: number;
};

/** A chat keeps its newest entries only, so the save stays small. */
export const CHAT_KEEP = 30;

/** Something happened that may become a message. `about` is who it happened to; `other` fills {o}. */
export type PhoneEvent = {
  trigger: MessageTrigger;
  traineeId: string;
  otherId?: string;
  when?: MessageWhen;
  vars?: ChatVars;
};

/* The four below are what the rest of the game calls. The base only returns the game as it is. */

/** Queues a private message. Changes `next` in place, like the other helpers of the day loop. */
export function notePhone(next: GameState, event: PhoneEvent): void {
  void next; void event;
}

/** Queues a group chat, when there are enough people for it. Changes `next` in place. */
export function noteGroupChat(next: GameState, trigger: GroupTrigger, about?: string[]): void {
  void next; void trigger; void about;
}

/** The player picked a reply: saves it and applies its small effect once. */
export function answerChat(state: GameState, chat: string, n: number, reply: number): GameState {
  void chat; void n; void reply;
  return state;
}

/** The player opened a chat: everything in it is read. */
export function readChat(state: GameState, chat: string): GameState {
  void chat;
  return state;
}

/** Newest conversation first. */
export function chatList(state: GameState): { key: string; thread: ChatThread; unread: number; last: ChatEntry }[] {
  return Object.entries(state.phone?.chats ?? {})
    .filter(([, thread]) => thread.entries.length)
    .map(([key, thread]) => ({ key, thread, last: thread.entries[thread.entries.length - 1], unread: thread.entries.filter((e) => e.n > thread.readTo).length }))
    .sort((a, b) => b.last.n - a.last.n);
}

export const unreadCount = (state: GameState) => chatList(state).reduce((sum, c) => sum + c.unread, 0);
