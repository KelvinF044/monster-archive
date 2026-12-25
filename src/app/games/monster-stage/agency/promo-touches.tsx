import { useLanguage } from "@/components/LanguageProvider";

import { getMeetingCopy } from "../content/meeting-copy";
import { getPromoCopy } from "../content/promo-copy";
import { dateOf, type GameState } from "../engine";
import { meetingOf, meetingOpen } from "../meeting";
import { promoMark, promoStarted, trophies } from "../promo";
import { Trophy } from "../screens/promo/promo-parts";
import { ANY_LIGHT } from "./fans";
import { fanTones } from "../road";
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

/** The poster column on the sidewalk while the fan club waits for its afternoon: a theatre ticket with the date. It opens the programme. */
export function MeetingPoster({ game, onOpen }: { game: GameState; onOpen?: () => void }) {
  const { locale } = useLanguage(), now = meetingOf(game);
  if (!now || !meetingOpen(game)) return null;
  const c = getMeetingCopy(locale).plan, [strong, mid, pale] = fanTones(game) ?? ANY_LIGHT, date = dateOf(now.date), day = date.getUTCDate(), month = date.toLocaleDateString(locale, { month: "short", timeZone: "UTC" }).replace(".", "").toUpperCase(), label = `${c.title}. ${now.booked ? `${c.booked}. ` : ""}${c.date(date.toLocaleDateString(locale, { day: "numeric", month: "long", timeZone: "UTC" }))}`;
  const heart = (x: number, y: number, s: number, fill: string) => <path d="M0 9.500C-14 0 -10 -9.500 -4.500 -8.500 -2 -8 -0.500 -6 0 -4.500 0.500 -6 2 -8 4.500 -8.500 10 -9.500 14 0 0 9.500Z" transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke="#160c28" strokeWidth={3 / s} strokeLinejoin="round" />;
  const art = (
    <>
      <i className="absolute inset-x-[-12%] bottom-[-4%] block h-[12%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,4,24,0.75),transparent)]" />
      <i className="ms-softlight absolute inset-x-[-34%] top-[2%] block h-[88%] bg-[radial-gradient(closest-side,rgba(255,224,150,0.7),transparent)]" />
      <svg viewBox="0 0 120 220" className="relative block h-full w-full overflow-visible" fill="none" stroke="#160c28" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M8 34Q60 -14 112 34Z" fill={strong} /><circle cx="60" cy="7" r="6" fill="#ffe27a" /><rect x="4" y="32" width="112" height="13" rx="5" fill="#5a2aa8" />
        <path d="M12 45H108V196H12Z" fill="#fff6e0" /><path d="M12 45H26V196H12Z" fill={pale} stroke="none" /><path d="M96 45H108V196H96Z" fill="#160c28" opacity="0.14" stroke="none" />
        <path d="M20 54H100V122H20Z" fill={strong} /><path d="M20 54H100V70Q90 82 80 70Q70 82 60 70Q50 82 40 70Q30 82 20 70Z" fill="#ffe27a" strokeWidth="3" />
        {heart(60, 98, 2, "#fff")}{heart(34, 110, 0.8, mid)}{heart(87, 108, 0.9, mid)}
        <text x="60" y="168" textAnchor="middle" fill="#a3125a" stroke="none" fontSize="46" className="font-display">{day}</text><text x="60" y="187" textAnchor="middle" fill="#2a1636" stroke="none" fontSize="17" fontWeight="800">{month}</text>
        <path d="M4 196H116V216H4Z" fill="#5a2aa8" />
      </svg>
      <svg viewBox="-14 -14 28 28" className={`absolute -right-[24%] -top-[7%] w-[46%] ${now.booked ? "" : "ms-goal"}`}><circle r="12" fill={now.booked ? "#23b26d" : "#ff2e88"} stroke="#160c28" strokeWidth="2.600" />{now.booked ? <path d="M-5.500 0.500L-1.500 4.500 6 -4" fill="none" stroke="#fff" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M0 -6.500V1M0 5.500V5.600" stroke="#fff" strokeWidth="3.800" strokeLinecap="round" />}</svg>
    </>
  ), box = "absolute bottom-[7%] left-[70.800%] z-[12] block h-[25%] w-[8.400%]";
  return onOpen
    ? <button type="button" data-testid="agency-meeting" data-booked={now.booked || undefined} aria-label={label} title={label} onClick={onOpen} className={`${box} transition-transform before:absolute before:-inset-2 hover:-translate-y-0.5`}>{art}</button>
    : <span aria-hidden="true" data-testid="agency-meeting" className={box}>{art}</span>;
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
