import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import { getCopy } from "../copy";
import type { GameState } from "../engine";
import { stageSeed, type Song } from "../phase0";
import { EVAL_TRIO, type EvalStage } from "../phase1";
import { judged } from "../plot";
import { fanTones, seedFor } from "../road";
import { ownSongView } from "../stage/own-song";
import { getP4StageCopy } from "../stage/p4-stage-copy";
import StageFlow from "../stage/StageFlow";
import { getStageCopy } from "../stage/stage-copy";
import LineupScreen from "./LineupScreen";

/**
 * A song before the judges (package P4), opened from the evaluation setup: three of them and a song, one of
 * the catalog or the group's own. It only tells the setup how it went: the scores come with everybody else's.
 * Leaving or reloading in the middle costs nothing.
 */
export default function EvalStageScreen({ game, locale, onDone, onBack }: { game: GameState; locale: Locale; onDone: (stage: EvalStage) => void; onBack: () => void }) {
  const t = getP4Copy(locale).evalStage, x = getP4StageCopy(locale), ours = ownSongView(game, locale);
  const [song, setSong] = useState<Song>(ours?.style ?? "dance");
  const [own, setOwn] = useState(ours !== null);
  const [picked, setPicked] = useState<string[]>([]);
  const [onStage, setOnStage] = useState(false);
  const trio = picked.flatMap((id) => game.trainees.filter((p) => p.id === id));

  return (
    <LineupScreen prefix="eval-stage" venue="hall" copy={getCopy(locale)} title={t.title} hint={t.rule} seed={stageSeed(game)} trainees={judged(game)} max={EVAL_TRIO}
      song={song} onSong={(s) => { setSong(s); setOwn(false); }} own={ours && { view: ours, on: own, onPick: () => { setSong(ours.style); setOwn(true); } }}
      picked={picked} onPicked={setPicked} status={x.pickThree(picked.length)} start={t.go} ready={picked.length === EVAL_TRIO} onStart={() => setOnStage(true)}
      back={getStageCopy(locale).start.back} onBack={onBack}>
      {onStage ? (
        <StageFlow trainees={trio} style={song} seed={seedFor(game, own)} venue="hall" own={own && ours ? ours : undefined} star={own ? ours?.star : undefined} sticks={fanTones(game)}
          onBack={() => setOnStage(false)}
          onDone={(performance, killing) => onDone({ trio: picked, song, ...(own ? { own: true } : {}), performance, ...(killing ? { killing } : {}) })} />
      ) : null}
    </LineupScreen>
  );
}
