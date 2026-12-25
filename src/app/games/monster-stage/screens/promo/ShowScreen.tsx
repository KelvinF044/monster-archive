import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../../engine";
import { backupReady, isShow, playShow, promoOf, skipToday, slotOf } from "../../promo";
import Backstage from "./Backstage";
import FinalPose from "./FinalPose";
import ShowStage from "./ShowStage";

/** The day of a show. Backstage, the stage (ShowStage) and the final pose: the save says which half is missing. */
export default function ShowScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const show = slotOf(game.day), [playing, setPlaying] = useState(false);
  // The best dancers first: four of them fit behind the seven.
  const [reserves] = useState(() => [...backupReady(game)].sort((a, b) => b.attrs.dance - a.attrs.dance).slice(0, 4)), [with4, setWith4] = useState(true);
  const backup = with4 ? reserves.map((t) => t.id) : [];
  if (!isShow(show)) return null;
  if (promoOf(game)?.now?.stage) return <FinalPose game={game} setGame={setGame} locale={locale} show={show} />;
  if (playing) return <ShowStage game={game} setGame={setGame} locale={locale} show={show} backup={backup} onBack={() => setPlaying(false)} />;
  return <Backstage game={game} locale={locale} show={show} reserves={reserves} backup={backup} onBackup={setWith4} onGo={() => setPlaying(true)} onAuto={() => setGame(playShow(game, backup))} onSkip={() => setGame(skipToday(game))} />;
}
