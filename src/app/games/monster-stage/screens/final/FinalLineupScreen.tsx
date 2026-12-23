import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import type { GameState } from "../../engine";
import { POSITIONS, confirmDebut, panelSeven, suggestPositions } from "../../final";

/** PROVISIONAL (P5): seven names, seven positions. The Visual team replaces it. */
export default function FinalLineupScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const c = getP5Copy(locale), seven = panelSeven(game).flatMap((id) => game.trainees.find((t) => t.id === id) ?? []), best = suggestPositions(seven);
  return (
    <section data-testid="final-lineup" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 p-4">
      <h1 className="font-display text-3xl">{c.lineup.title}</h1>
      {POSITIONS.map((p) => <p key={p} data-testid={`position-${p}`}>{c.positions[p].name}: {game.trainees.find((t) => t.id === best[p])?.name}</p>)}
      <button type="button" data-testid="lineup-confirm" onClick={() => setGame(confirmDebut(game, best))} className="rounded-full bg-violet-600 px-8 py-3">{c.lineup.confirm}</button>
    </section>
  );
}
