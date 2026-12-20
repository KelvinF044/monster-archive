import type { Locale } from "@/lib/i18n/config";

import { formatWon } from "../copy";
import type { GameState } from "../engine";
import { startPhase1 } from "../phase1";
import { getPhase1Copy } from "../phase1-copy";
import Centered from "../ui/Centered";
import type { Copy } from "../ui/shared";

/** End of Fase 0: summary and the door to Fase 1. */
export default function PhaseDoneScreen({ game, setGame, copy, locale, reset }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void;
}) {
  return (
    <Centered>
      <div data-testid="phase-done" className="w-full max-w-md rounded-3xl border border-white/10 bg-black/50 p-6 text-center backdrop-blur">
        <p className="font-display text-3xl text-violet-200">{getPhase1Copy(locale).doneTitle}</p>
        <p className="mt-3 text-sm text-zinc-300">{getPhase1Copy(locale).doneText}</p>
        <p className="mt-4 text-xs text-zinc-400">{copy.summary(game.trainees.length, formatWon(game.money, locale), game.fans)}</p>
        <div className="mt-6 flex flex-col gap-2">
          <button type="button" data-testid="phase1-start" onClick={() => setGame(startPhase1(game))} className="rounded-full bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500">{getPhase1Copy(locale).start} ▸</button>
          <button type="button" data-testid="phase-done-new-game" onClick={reset} className="rounded-full border border-white/15 px-5 py-3 text-sm text-zinc-300">{copy.newGame}</button>
        </div>
      </div>
    </Centered>
  );
}
