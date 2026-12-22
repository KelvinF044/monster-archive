"use client";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import type { StaffRole, WorkId } from "../facilities";
import type { Copy } from "../ui/shared";

/** Windows of package P2 over the agency. The clock stops while one is open. */
export type Sheet =
  | { id: "planner"; traineeId?: string }
  | { id: "group" }
  | { id: "harmony" }
  | { id: "works"; work?: WorkId }
  | { id: "staff"; role?: StaffRole };

/**
 * Shows the open window, the opening scene of a finished room (game.building.opening) and the small
 * card of a pair moment (game.moment). HubScreen only decides which one is open.
 */
export default function Sheets({ sheet, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; sheet: Sheet | null; onOpen: (s: Sheet | null) => void;
}) {
  if (!sheet) return null;
  return <button type="button" data-testid={`sheet-${sheet.id}`} onClick={() => onOpen(null)} className="fixed inset-0 z-40 bg-black/80">{sheet.id}</button>;
}
