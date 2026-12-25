import { useState } from "react";

import { getMeetingCopy } from "../../content/meeting-copy";
import { IconSparkle } from "../../icons";
import { finishMeetingGame, meetingOf, playMeetingSong } from "../../meeting";
import { useSfx } from "../../sfx/useSfx";
import Arrive from "./Arrive";
import { GameArt } from "./art";
import LetterPart from "./LetterPart";
import MeetingStage from "./MeetingStage";
import Quiz from "./Quiz";
import Result from "./Result";
import Room, { Door, Group, MAIN, SIDE, type PartProps } from "./room";
import Steps from "./Steps";

/** The afternoon with the fan club: the curtain and the song, one game, one letter and the photo. Each part is saved when it ends. On the step "meeting-result", how it went. */
export default function MeetingScreen(props: PartProps) {
  const { game, setGame, locale } = props, now = meetingOf(game), [stage, setStage] = useState(false), { play } = useSfx();
  if (!now) return null;
  if (game.step === "meeting-result") return now.result ? <Result {...props} /> : null;
  if (!now.song) return stage ? <MeetingStage game={game} setGame={setGame} locale={locale} onBack={() => setStage(false)} /> : <Arrive game={game} locale={locale} onPlay={() => { play("click"); setStage(true); }} onAuto={() => { play("click"); setGame(playMeetingSong(game)); }} />;
  if (!now.game) return <Game {...props} />;
  return <LetterPart {...props} />;
}

function Game(props: PartProps) {
  const { game, setGame, locale } = props, copy = getMeetingCopy(locale), c = copy.day, { play } = useSfx(), [on, setOn] = useState(false), kind = meetingOf(game)!.plan.game;
  if (on) return kind === "quiz" ? <Quiz {...props} /> : <Steps {...props} />;
  return (
    <Room game={game} locale={locale} part="game" state="door" light="party" hold="cards" stage={<Group game={game} expression="excited" />} dock={
      <Door title={copy.plan.games[kind].name} text={`${c.parts.game.text} ${copy.plan.games[kind].text}`} art={<GameArt game={kind} className="h-16 lg:h-28" />}>
        <button type="button" data-testid="meeting-game-auto" onClick={() => { play("click"); setGame(finishMeetingGame(game)); }} className={SIDE}>{c.auto}</button>
        <button type="button" autoFocus data-testid="meeting-game-play" onClick={() => { play("click"); setOn(true); }} className={MAIN}><IconSparkle size={22} duo={false} />{c.play}</button>
      </Door>
    } />
  );
}
