"use client";

import type { Locale } from "@/lib/i18n/config";

import { getP3Copy } from "../content/p3-copy";
import type { GameState } from "../engine";
import { MEMORY_IDS, type MemoryId } from "../memories";
import SheetFrame, { SheetHead } from "./SheetFrame";

/** The memory album. The base only counts them. */
export default function Album({ game, locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; first?: MemoryId; onClose: () => void;
}) {
  const c = getP3Copy(locale).album;
  return (
    <SheetFrame id="album" label={c.title} onClose={onClose}>
      <SheetHead title={c.title} hint={c.hint} onClose={onClose} />
      <p className="p-4">{c.count(game.memories?.length ?? 0, MEMORY_IDS.length)}</p>
    </SheetFrame>
  );
}
