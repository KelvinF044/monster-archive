import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { FINAL_COMMENTS, getP5Copy } from "../../content/p5-copy";
import type { GameState } from "../../engine";
import { runFinal } from "../../final";
import { bestType, type EvalType } from "../../phase1";
import { fanTones, songMembers } from "../../road";
import { ownSongView } from "../../stage/own-song";
import StageFlow from "../../stage/StageFlow";

/** PROVISIONAL (P5): what each one shows alone, then the group's song on the Stage. Programming finishes the flow. */
export default function FinalSetupScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const c = getP5Copy(locale).final, view = ownSongView(game, locale), trio = songMembers(game);
  const [types] = useState<Record<string, EvalType>>(() => Object.fromEntries(game.trainees.map((t) => [t.id, bestType(t)])));
  const [onStage, setOnStage] = useState(false);
  return (
    <section data-testid="final-setup" className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-4">
      <h1 className="font-display text-3xl">{c.title}</h1><p>{c.hint}</p>
      <button type="button" data-testid="final-go" disabled={!view} onClick={() => setOnStage(true)} className="rounded-full bg-violet-600 px-8 py-3">{c.go}</button>
      {onStage && view ? <StageFlow trainees={trio} style={view.style} seed={view.seed} venue="hall" own={view} star={view.star} sticks={fanTones(game)} onBack={() => setOnStage(false)}
        onDone={(performance, killing) => setGame(runFinal(game, { types, trio: trio.map((t) => t.id), performance, ...(killing ? { killing } : {}) }, FINAL_COMMENTS))} /> : null}
    </section>
  );
}
