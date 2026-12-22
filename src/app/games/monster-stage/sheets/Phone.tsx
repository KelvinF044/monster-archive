"use client";

import type { Locale } from "@/lib/i18n/config";

import { getP3Copy } from "../content/p3-copy";
import type { GameState } from "../engine";
import { chatList } from "../phone";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

/** The manager's phone: chats, album and the audition of the day. The base only lists the chats. */
export default function Phone({ game, locale, onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; chat?: string; onClose: () => void; onOpen: (s: Sheet) => void;
}) {
  const c = getP3Copy(locale).phone;
  return (
    <SheetFrame id="phone" label={c.title} onClose={onClose}>
      <SheetHead title={c.title} onClose={onClose} />
      <ul className="p-4">{chatList(game).map(({ key, thread }) => <li key={key}>{thread.name || c.group}</li>)}</ul>
      <button type="button" data-testid="phone-app-album" onClick={() => onOpen({ id: "album" })}>{c.apps.album}</button>
      <button type="button" data-testid="phone-app-daily" onClick={() => onOpen({ id: "daily" })}>{c.apps.daily}</button>
    </SheetFrame>
  );
}
