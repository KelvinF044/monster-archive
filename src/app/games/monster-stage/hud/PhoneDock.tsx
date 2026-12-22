"use client";

import type { Locale } from "@/lib/i18n/config";

import { getP3Copy } from "../content/p3-copy";
import type { GameState } from "../engine";
import { unreadCount } from "../phone";
import type { Sheet } from "../sheets/Sheets";

/**
 * The phone over the agency: the button with the badge, the message that just arrived and the photo
 * of a new memory. Everything here floats, waits its turn and never stops the clock. `quiet` = a
 * window, a popup or the tutorial is on screen: only the button stays.
 */
export default function PhoneDock({ game, locale, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; quiet: boolean; onOpen: (s: Sheet) => void;
}) {
  const c = getP3Copy(locale).phone;
  return (
    <button type="button" data-testid="phone-button" aria-label={c.open} title={c.unread(unreadCount(game))} onClick={() => onOpen({ id: "phone" })}
      className="absolute right-2 top-2 z-20 rounded-full bg-violet-600 px-3 py-2 text-xs font-bold text-white">
      {c.title} {unreadCount(game) || ""}
    </button>
  );
}
