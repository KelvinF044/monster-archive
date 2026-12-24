import { useLanguage } from "@/components/LanguageProvider";

import { getPromoCopy } from "../content/promo-copy";
import type { GameState } from "../engine";
import { promoMark, promoStarted, trophies } from "../promo";
import { Trophy } from "../screens/promo/promo-parts";
import { Van } from "../sheets/road/facades";

/** The weeks of the promotion, seen from the street: the van that waits for them, and the shelf that keeps what they won. Both open the week. */

/** At the door from the evening before a show or the autographs. The fans of the sidewalk are in front of it. */
export function ShowVan({ game, onOpen }: { game: GameState; onOpen?: () => void }) {
  const { locale } = useLanguage(), next = [game.day, game.day + 1].flatMap((d) => promoMark(game, d)).find((x) => x !== "noctyra");
  if (!next) return null;
  const label = getPromoCopy(locale).agency.van, art = (
    <>
      <i className="absolute inset-x-[2%] bottom-[-5%] block h-[16%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,4,24,0.7),transparent)]" />
      <i data-sky="night" className="absolute -right-[46%] top-[34%] block h-[62%] w-[62%] bg-[radial-gradient(closest-side,rgba(255,240,170,0.85),transparent)] opacity-0" />
      <Van game={game} className="w-full" />
      <svg viewBox="-14 -14 28 28" className="ms-goal absolute -right-[6%] -top-[24%] w-[32%]"><circle r="12" fill={next === "signing" ? "#ffe27a" : "#ff2e88"} stroke="#160c28" strokeWidth="2.600" />{next === "signing" ? <path d="M-6 6L-4 1 4 -7 7 -4 -1 4Z" fill="#fff" stroke="#160c28" strokeWidth="1.800" strokeLinejoin="round" /> : <path d="M-4.500 -6.500L7 0 -4.500 6.500Z" fill="#fff" />}</svg>
    </>
  ), box = "absolute bottom-[6.400%] left-[34%] z-[12] block w-[12.500%]";
  return onOpen
    ? <button type="button" data-testid="agency-van" data-for={next} aria-label={label} title={label} onClick={onOpen} className={`${box} transition-transform before:absolute before:-inset-2 hover:-translate-y-0.5`}>{art}</button>
    : <span aria-hidden="true" data-testid="agency-van" data-for={next} className={box}>{art}</span>;
}

const FIT = 6;
/** The cabinet of the reception, with a lamp of its own. It holds the last six; a small plate says how many there are. */
export function TrophyShelf({ game, onOpen }: { game: GameState; onOpen?: () => void }) {
  const { locale } = useLanguage();
  if (!promoStarted(game)) return null;
  const won = trophies(game), show = [...won].slice(0, FIT).reverse(), label = getPromoCopy(locale).agency.shelf(won.length), art = (
    <>
      <i className="absolute inset-0 rounded-[0.6cqw] border-[max(0.32cqw,1.5px)] border-[#160c28] bg-[linear-gradient(90deg,#8a4a2c,#b06a3e_12%_88%,#7a3f26)] shadow-[0_0.5cqw_0.9cqw_rgba(10,4,24,0.5)]" />
      <i className="absolute inset-x-[7%] bottom-[7%] top-[7%] rounded-[0.3cqw] bg-[linear-gradient(#5a2f5e,#3a1d4c)]" />
      {won.length ? <i className="ms-softlight absolute inset-x-[-14%] top-[-6%] block h-[104%] bg-[radial-gradient(closest-side,rgba(255,232,150,0.6),transparent)]" /> : null}
      {[0, 1].map((row) => (
        <span key={row} className={`absolute inset-x-[7%] flex h-[43%] items-end justify-evenly border-b-[max(0.35cqw,1.5px)] border-[#e0a269] ${row ? "bottom-[6%]" : "top-[7%]"}`}>
          {[0, 1, 2].map((i) => { const x = show[row * 3 + i]; return x ? <Trophy key={i} show={x.show} shine={won[0] === x} className="h-[94%]" /> : <i key={i} className="mb-[4%] block h-[10%] w-[20%] rounded-[50%] bg-[#160c28]/45" />; })}
        </span>
      ))}
      {won.length > FIT ? <b className="absolute -bottom-[4%] left-1/2 z-10 -translate-x-1/2 rounded-full border-[max(0.2cqw,1px)] border-[#160c28] bg-[#ffe27a] px-[max(0.6cqw,4px)] text-[max(1.2cqw,0.6rem)] font-extrabold leading-tight text-[#2a1636]">×{won.length}</b> : null}
    </>
  ), box = "absolute right-[2.5%] top-[7%] z-[13] block h-[78%] w-[37%]";
  return onOpen
    ? <button type="button" data-testid="agency-shelf" data-n={won.length} aria-label={label} title={label} onClick={onOpen} className={`${box} transition-transform hover:scale-[1.03]`}>{art}</button>
    : <span aria-hidden="true" data-testid="agency-shelf" data-n={won.length} className={box}>{art}</span>;
}
