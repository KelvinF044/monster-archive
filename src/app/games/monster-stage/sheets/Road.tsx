import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import type { Copy } from "../ui/shared";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

/** The road to the debut: hype, videos, song, names (package P4). Placeholder: the Visual team builds it. */
export default function Road({ locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
}) {
  const p = getP4Copy(locale);
  return <SheetFrame id="road" label={p.road.title} onClose={onClose}><SheetHead title={p.road.title} onClose={onClose} /></SheetFrame>;
}
