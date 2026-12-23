import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../content/p5-copy";
import { sceneText } from "../content/scene-text";
import type { GameState } from "../engine";
import { plotOf } from "../plot";
import SheetFrame from "./SheetFrame";

/** PROVISIONAL (P5): every scene lived, with the choice. The Visual team replaces it. */
export default function Diary({ game, locale, onClose }: { game: GameState; locale: Locale; onClose: () => void }) {
  const c = getP5Copy(locale).diary;
  return (
    <SheetFrame id="diary" label={c.title} onClose={onClose}>
      <ul className="relative m-auto max-w-xl space-y-2 rounded-2xl bg-black/80 p-6"><li><h2>{c.title}</h2></li>{plotOf(game).done.map((d) => <li key={`${d.id}-${d.day}`}>{sceneText(game, d, locale).title}</li>)}</ul>
    </SheetFrame>
  );
}
