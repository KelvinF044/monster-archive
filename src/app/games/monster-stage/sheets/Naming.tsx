import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import type { Copy } from "../ui/shared";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

/** The name of the group or of the fan club (package P4). Placeholder: the Visual team builds it. */
export default function Naming({ what, locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
  what: "groupName" | "fandom";
}) {
  const p = getP4Copy(locale);
  const title = what === "fandom" ? p.naming.fandom.title : p.naming.group.title;
  return <SheetFrame id="naming" label={title} onClose={onClose}><SheetHead title={title} onClose={onClose} /></SheetFrame>;
}
