import type { Locale } from "@/lib/i18n/config";

import { getBmNews } from "../content/bm-news";
import { getP5Copy } from "../content/p5-copy";
import type { GameState } from "../engine";
import { newsCast, plotOf, seeNews } from "../plot";
import { givenName } from "../stage/cast";
import SheetFrame from "./SheetFrame";

/** PROVISIONAL (P5): the office TV with the BABYMONSTER news that already came out. The Visual team replaces it. */
export default function News({ game, setGame, locale, first, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; first?: string; onClose: () => void }) {
  const c = getP5Copy(locale).news, list = plotOf(game).news, open = first ?? list[0]?.id;
  const [n, o] = open ? newsCast(game, open) : [], item = getBmNews(locale, { n: n ? givenName(n) : "", o: o ? givenName(o) : "" }).find((x) => x.id === open);
  return (
    <SheetFrame id="news" label={c.title} onClose={() => { if (open) setGame(seeNews(game, open)); onClose(); }}>
      <div className="relative m-auto max-w-xl space-y-2 rounded-2xl bg-black/80 p-6"><h2>{c.title}</h2>{item ? <><b>{item.headline}</b><p>{item.body}</p></> : <p>{c.empty}</p>}</div>
    </SheetFrame>
  );
}
