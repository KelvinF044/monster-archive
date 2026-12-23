import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import { seePremiere } from "../road";
import type { Copy } from "../ui/shared";
import SheetFrame, { SheetHead } from "./SheetFrame";

/** Her video goes online: it plays, the views climb, the comments come in. Placeholder: the Visual team builds it. */
export default function Premiere({ traineeId, game, setGame, locale }: { traineeId: string; game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale }) {
  const p = getP4Copy(locale).premiere, close = () => setGame(seePremiere(game, traineeId));
  return <SheetFrame id="premiere" label={p.title} onClose={close}><SheetHead title={p.title} onClose={close} /></SheetFrame>;
}
