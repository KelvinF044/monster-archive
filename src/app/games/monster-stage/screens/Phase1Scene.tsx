import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { finishScene, plotOf } from "../plot";
import Player from "./scene/Player";

/**
 * A dated scene of Fase 1, full screen (package P5). The look lives in screens/scene/ and the diary plays the same
 * scenes again with it. Here is the contract with the rules: it reads plot.now and calls finishScene once, at the end.
 */
export default function Phase1Scene({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const { now } = plotOf(game);
  return now ? <Player game={game} now={now} locale={locale} onEnd={(choice, version) => setGame(finishScene(game, choice, version))} /> : null;
}
