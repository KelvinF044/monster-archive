import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import type { Copy } from "../ui/shared";

/** The song is out: score, chart, cover and the image to share. Placeholder: the Visual team builds it. */
export default function SongResultScreen({ locale, onDone }: { game: GameState; copy: Copy; locale: Locale; onDone: () => void }) {
  return <button type="button" data-testid="song-back" onClick={onDone}>{getP4Copy(locale).stage.close}</button>;
}
