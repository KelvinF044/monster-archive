import type { Locale } from "@/lib/i18n/config";

import { getMvCopy } from "../../content/mv-copy";
import type { GameState } from "../../engine";
import SheetFrameHead from "./Provisional";
import type { DebutPlace } from "./DebutRoom";

/** PROVISIONAL (package 2): Visual makes this screen. */
export default function MvPremiere({ locale, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  return <SheetFrameHead title={getMvCopy(locale).premiere.title} onClose={onClose} />;
}
