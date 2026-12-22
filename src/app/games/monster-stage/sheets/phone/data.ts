import type { Locale } from "@/lib/i18n/config";

import { dateOf, type GameState, type Trainee } from "../../engine";
import { expressionOf, type Expression } from "../../expressions";
import { faceOf } from "../../face";
import { GROUP_CHAT } from "../../phone";
import { givenName } from "../../stage/cast";
import { colourOf } from "../look";
import { chatView } from "../chat-view";

/** JOIN: these three come from "../../phone" once its chatView, answerChat and readChat are the real ones (change here and in the import above). */
export { answerChat, chatView, readChat } from "../chat-view";

export type ChatItem = ReturnType<typeof chatView>[number];
export type ChatBubble = ChatItem["bubbles"][number];

/** Who is on the other side of a chat: her face and colour, also after she left. `trainee` is null then (and in the group). */
export type Contact = { key: string; name: string; given: string; face: number; colour: string; trainee: Trainee | null; expression: Expression; gone: boolean };

export function contactOf(game: GameState, key: string): Contact {
  const thread = game.phone?.chats[key], i = game.trainees.findIndex((t) => t.id === key), trainee = game.trainees[i] ?? null;
  const name = trainee?.name ?? thread?.name ?? "";
  return {
    key, name, given: trainee ? givenName(trainee) : name, face: trainee ? faceOf(trainee.look) : thread?.face ?? 0, colour: i < 0 ? "#a8a2b8" : colourOf(i),
    trainee, expression: trainee ? expressionOf(trainee) : "normal", gone: key !== GROUP_CHAT && Boolean(thread?.gone || !trainee),
  };
}

/** The look of somebody known only by her face number (she may have left). */
export const lookOf = (face: number) => ({ skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0, face });

/** The short name of who speaks in the group. */
export const givenOf = (game: GameState, who: { id: string; name: string }) => { const t = game.trainees.find((x) => x.id === who.id); return t ? givenName(t) : who.name; };

/** What the list shows under a name: the newest line, whoever wrote it. */
export function lastLine(game: GameState, locale: Locale, key: string, you: string): string {
  const items = chatView(game, locale, key), b = items[items.length - 1]?.bubbles.at(-1);
  if (!b) return "";
  return b.from === "me" ? `${you}: ${b.text}` : b.who ? `${givenOf(game, b.who)}: ${b.text}` : b.text;
}

/** First new line of a chat: the one a preview shows. */
export function firstNewLine(game: GameState, locale: Locale, key: string): { n: number; text: string; who?: ChatBubble["who"] } | null {
  const readTo = game.phone?.chats[key]?.readTo ?? 0, item = chatView(game, locale, key).find((i) => i.n > readTo), b = item?.bubbles[0];
  return item && b ? { n: item.n, text: b.text, who: b.who } : null;
}

export function dayLabel(day: number, today: number, locale: Locale, words: { today: string; yesterday: string }): string {
  if (day === today) return words.today;
  if (day === today - 1) return words.yesterday;
  return dateOf(day).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" }).replace(/ de /g, " ").replace(".", "");
}

/** The manager opens the phone at the end of the day: a time that fits the night behind it, the same all day. */
export function clockOf(day: number): string {
  const m = 21 * 60 + 12 + ((day * 37) % 146);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}

/** Wallpaper: our own places, chosen by how far the story went and by the season, and who smiles in front. */
export function wallpaperOf(game: GameState): { url: string; at: string; tint: string; who: { t: Trainee; face: Expression }[] } {
  const dir = "/games/monster-stage", month = dateOf(game.day).getUTCMonth(), shown = game.seen.includes("showcase");
  const place = shown ? { url: `${dir}/bg/showcase.webp`, at: "78% 0", tint: "rgba(60,10,90,0.25)" }
    : month === 11 || month < 2 ? { url: `${dir}/rooms/rest-night.webp`, at: "52% 0", tint: "rgba(40,10,70,0.2)" }
    : month < 5 ? { url: `${dir}/bg/city.webp`, at: "84% 0", tint: "rgba(80,20,90,0.1)" }
    : month < 8 ? { url: `${dir}/rooms/rest-day.webp`, at: "56% 0", tint: "rgba(120,30,90,0.1)" }
    : { url: `${dir}/bg/agency.webp`, at: "30% 0", tint: "rgba(90,20,50,0.15)" };
  // The happiest three, one always in the middle.
  const who = [...game.trainees].sort((a, b) => b.mood - a.mood).slice(0, 3).map((t, i) => ({ t, face: (shown || i === 0 ? "excited" : "happy") as Expression }));
  return { ...place, who };
}
