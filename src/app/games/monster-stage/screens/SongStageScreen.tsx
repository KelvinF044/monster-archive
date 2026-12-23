import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { releaseSong } from "../road";
import type { Copy } from "../ui/shared";

/** The first stage of the pre-debut song (step "song-stage"). Placeholder: the Programming team builds it over StageFlow. */
export default function SongStageScreen({ game, setGame }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale }) {
  return <button type="button" onClick={() => setGame(releaseSong(game))}>▸</button>;
}
