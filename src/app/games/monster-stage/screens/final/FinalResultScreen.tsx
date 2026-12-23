import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import type { GameState } from "../../engine";
import { afterFinal, lastFinal } from "../../final";

/** PROVISIONAL (P5): the panel's decision. The Visual team replaces it. */
export default function FinalResultScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const c = getP5Copy(locale).final, last = lastFinal(game);
  if (!last) return null;
  return (
    <section data-testid="final-result" data-passed={last.passed} className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 p-4">
      <h1 className="font-display text-3xl">{c.resultTitle}</h1>
      {last.entries.map((e) => <p key={e.id}>{e.place}. {e.name} {e.score} {e.grade}</p>)}
      <p>{c.average}: {last.average} {last.grade} · {last.passed ? c.passed : c.failed}</p>
      <button type="button" data-testid="final-result-next" onClick={() => setGame(afterFinal(game))} className="rounded-full bg-violet-600 px-8 py-3">{last.passed ? c.toLineup : c.toMentor}</button>
    </section>
  );
}
