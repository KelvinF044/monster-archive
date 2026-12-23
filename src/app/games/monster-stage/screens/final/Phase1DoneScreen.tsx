import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import type { GameState } from "../../engine";
import { debutOf } from "../../final";

/** PROVISIONAL (P5): the poster of the seven and the numbers of the Fase. The Visual team replaces it. */
export default function Phase1DoneScreen({ game, setGame, locale, reset }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; reset: () => void }) {
  const c = getP5Copy(locale), debut = debutOf(game);
  return (
    <section data-testid="phase1-done" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 p-4">
      <h1 className="font-display text-3xl">{c.done.title}</h1>
      {debut?.cast.map((p) => <p key={p.id}>{p.name}: {c.positions[p.position].name}</p>)}
      <button type="button" data-testid="phase1-done-keep" onClick={() => setGame({ ...game, step: "hub" })} className="rounded-full bg-violet-600 px-8 py-3">{c.done.keep}</button>
      <button type="button" data-testid="phase1-done-new" onClick={reset}>{c.done.newGame}</button>
    </section>
  );
}
