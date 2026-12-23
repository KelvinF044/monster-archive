import type { Locale } from "@/lib/i18n/config";

import { getTeaserCopy } from "../../content/teaser-copy";
import type { GameState } from "../../engine";
import SheetFrameHead from "./Provisional";
import type { DebutPlace } from "./DebutRoom";

/** PROVISIONAL (package 2): Visual makes this screen. */
export default function CountdownWall({ locale, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  return <SheetFrameHead title={getTeaserCopy(locale).title} onClose={onClose} />;
}
