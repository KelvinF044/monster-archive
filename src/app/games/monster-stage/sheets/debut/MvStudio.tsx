import type { Locale } from "@/lib/i18n/config";

import { getMvCopy } from "../../content/mv-copy";
import type { GameState } from "../../engine";
import type { Copy } from "../../ui/shared";
import SheetFrameHead from "./Provisional";
import type { DebutPlace } from "./DebutRoom";

/** PROVISIONAL (package 2): Visual makes this screen. */
export default function MvStudio({ locale, onClose }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void }) {
  return <SheetFrameHead title={getMvCopy(locale).studio.title} onClose={onClose} />;
}
