import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import type { GameState } from "../../engine";
import type { Copy } from "../../ui/shared";
import SheetFrame, { SheetHead } from "../SheetFrame";
import type { Sheet } from "../Sheets";

export type DebutPlace = "wall" | "concept" | "single" | "rehearsal";

/** Fase 2: the room of the debut. PROVISIONAL: the visual team owns this folder. */
export default function DebutRoom({ locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; at?: DebutPlace; onClose: () => void; onOpen: (s: Sheet | null) => void;
}) {
  const c = getDebutCopy(locale).room;
  return <SheetFrame id="debut" label={c.title} onClose={onClose}><SheetHead title={c.title} hint={c.hint} onClose={onClose} /></SheetFrame>;
}
