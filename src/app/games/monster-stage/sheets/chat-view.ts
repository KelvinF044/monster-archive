/**
 * STAND-IN, to be deleted at the join: `chatView` has the exact signature of the helper that Programação is
 * writing in phone.ts, and `answerChat` / `readChat` do the visible half of the real ones (the base of phone.ts
 * returns the game as it is). Nothing here touches energy, mood or money.
 *
 * To swap: in Phone.tsx, phone/Chat.tsx, phone/Home.tsx, phone/ChatList.tsx and hud/PhoneDock.tsx change
 * the path "./chat-view" (or "../chat-view", "../sheets/chat-view") to phone.ts, and delete this file.
 */
import type { Locale } from "@/lib/i18n/config";

import { getGroupChat, type Slot } from "../content/group-chats";
import { getMessage } from "../content/messages";
import type { GameState } from "../engine";
import { GROUP_CHAT } from "../phone";

export type ChatBubble = { from: "them" | "me"; who?: { id: string; name: string; face: number }; text: string };
export type ChatItem = { n: number; day: number; id: string; bubbles: ChatBubble[]; replies: { label: string; index: number }[]; answered: boolean };

export function chatView(state: GameState, locale: Locale, key: string): ChatItem[] {
  const thread = state.phone?.chats[key];
  if (!thread) return [];
  const faceOfId = (id: string) => state.trainees.find((t) => t.id === id)?.look.face ?? state.phone?.chats[id]?.face ?? 0;
  return thread.entries.flatMap((e): ChatItem[] => {
    const me = (text: string): ChatBubble => ({ from: "me", text });
    const pick = <A,>(replies: { label: string; after: A[] }[], say: (a: A) => ChatBubble) => {
      const chosen = e.reply === undefined ? null : replies[e.reply];
      return { more: chosen ? [me(chosen.label), ...chosen.after.map(say)] : [], replies: e.reply === undefined && !thread.gone ? replies.map((r, index) => ({ label: r.label, index })) : [], answered: e.reply !== undefined };
    };
    if (key === GROUP_CHAT) {
      const cast = e.cast ?? [], name = (i: number) => cast[i]?.name;
      const view = getGroupChat(locale, e.id, { a: name(0), b: name(1), c: name(2), m: state.managerName, o: e.vars?.o });
      if (!view) return [];
      const say = ([slot, text]: [Slot, string]): ChatBubble => { const who = cast["abc".indexOf(slot)]; return { from: "them", who: who ? { ...who, face: faceOfId(who.id) } : undefined, text }; };
      const { more, ...rest } = pick(view.replies, say);
      return [{ n: e.n, day: e.day, id: e.id, bubbles: [...view.lines.map(say), ...more], ...rest }];
    }
    const view = getMessage(locale, e.id, { m: state.managerName, n: thread.name, ...e.vars });
    if (!view) return [];
    const say = (text: string): ChatBubble => ({ from: "them", text });
    const { more, ...rest } = pick(view.replies, say);
    return [{ n: e.n, day: e.day, id: e.id, bubbles: [...view.lines.map(say), ...more], ...rest }];
  });
}

const change = (state: GameState, key: string, fn: (t: NonNullable<GameState["phone"]>["chats"][string]) => NonNullable<GameState["phone"]>["chats"][string]): GameState => {
  const phone = state.phone, thread = phone?.chats[key];
  return phone && thread ? { ...state, phone: { ...phone, chats: { ...phone.chats, [key]: fn(thread) } } } : state;
};

export const answerChat = (state: GameState, key: string, n: number, reply: number): GameState =>
  change(state, key, (t) => ({ ...t, entries: t.entries.map((e) => (e.n === n && e.reply === undefined ? { ...e, reply } : e)) }));

export const readChat = (state: GameState, key: string): GameState =>
  change(state, key, (t) => ({ ...t, readTo: Math.max(t.readTo, ...t.entries.map((e) => e.n)) }));
