import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import { hypeOf, roadOpen } from "../road";
import type { Sheet } from "../sheets/Sheets";

/** The hype meter over the building, and the door to the road. Placeholder: the Visual team builds it. */
export default function RoadDock({ game, locale, onOpen }: { game: GameState; locale: Locale; quiet: boolean; onOpen: (s: Sheet) => void }) {
  if (!roadOpen(game)) return null;
  const c = getP4Copy(locale).road;
  return <button type="button" data-testid="road-button" onClick={() => onOpen({ id: "road" })} className="absolute left-3 top-3 z-[21] h-11 rounded-full bg-[#ff2e88] px-4 text-sm font-bold text-white">{c.hype} {Math.round(hypeOf(game))}</button>;
}
