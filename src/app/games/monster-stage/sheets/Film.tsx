import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import type { Copy } from "../ui/shared";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

/** Filming an introduction video: who, which idea, three takes, the cover (package P4). Placeholder: the Visual team builds it. */
export default function Film({ locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
  /** Opens with her already chosen. */
  first?: string;
}) {
  const p = getP4Copy(locale);
  return <SheetFrame id="film" label={p.film.title} onClose={onClose}><SheetHead title={p.film.title} onClose={onClose} /></SheetFrame>;
}
