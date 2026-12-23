import { useState } from "react";

import type { GameState } from "../engine";
import { stageSeed, type Song } from "../phase0";
import type { StagePerformance } from "../stage/contract";
import StageFlow from "../stage/StageFlow";
import type { Copy } from "../ui/shared";
import LineupScreen from "./LineupScreen";

/**
 * December showcase: pick the song and three trainees, then the Stage. The song in progress lives
 * only here: reloading the page in the middle of it comes back to this choice.
 */
export default function ShowcaseSetupScreen({ game, copy, onStart }: {
  game: GameState; copy: Copy; onStart: (lineup: string[], song: Song, performance: StagePerformance, killing?: string) => void;
}) {
  const [song, setSong] = useState<Song>("dance");
  const [picked, setPicked] = useState<string[]>([]);
  const [onStage, setOnStage] = useState(false);
  const available = game.trainees.filter((t) => t.activity.kind !== "job");
  const need = Math.min(3, available.length);

  return (
    <LineupScreen prefix="showcase" venue="showcase" copy={copy} title={copy.showcaseTitle} hint={copy.showcaseHint} seed={stageSeed(game)}
      trainees={available} max={need} song={song} onSong={setSong} picked={picked} onPicked={setPicked}
      status={copy.pickThree(picked.length + (3 - need))} start={copy.goOnStage} ready={need > 0 && picked.length >= need} onStart={() => setOnStage(true)}>
      {onStage ? (
        <StageFlow trainees={picked.flatMap((id) => available.filter((t) => t.id === id))} style={song} seed={stageSeed(game)} venue="showcase"
          onBack={() => setOnStage(false)} onDone={(performance, killing) => onStart(picked, song, performance, killing)} />
      ) : null}
    </LineupScreen>
  );
}
