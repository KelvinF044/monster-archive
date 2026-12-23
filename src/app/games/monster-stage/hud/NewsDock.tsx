import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../content/p5-copy";
import type { GameState } from "../engine";
import { isPhase1 } from "../phase1";
import { unseenNews } from "../plot";
import type { Sheet } from "../sheets/Sheets";

/** PROVISIONAL (P5): the way into the news and the diary, over the building. The Visual team replaces it. */
export default function NewsDock({ game, locale, onOpen }: { game: GameState; locale: Locale; /** Something else is on screen: no pop-up. */ quiet: boolean; onOpen: (s: Sheet) => void }) {
  const c = getP5Copy(locale), fresh = unseenNews(game);
  if (!isPhase1(game)) return null;
  return (
    <div className="absolute left-1/2 top-2 z-20 flex -translate-x-1/2 gap-2 text-xs">
      <button type="button" data-testid="open-news" data-new={fresh.length} onClick={() => onOpen({ id: "news", ...(fresh[0] ? { item: fresh[0].id } : {}) })} className="rounded-full bg-black/70 px-3 py-1">{fresh.length ? c.news.fresh : "TV"}</button>
      <button type="button" data-testid="open-diary" onClick={() => onOpen({ id: "diary" })} className="rounded-full bg-black/70 px-3 py-1">{c.diary.title}</button>
    </div>
  );
}
